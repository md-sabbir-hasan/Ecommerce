// src/services/order.service.js
import crypto from 'crypto';
import prisma from '../database/client.js';
import { AppError } from '../utils/AppError.js';
import { upsertCustomerForOrderTx } from './customer.service.js';
import { calculateDeliveryCharge } from './settings.service.js';
import { deductStockTx, restoreStockTx } from './inventory.service.js';
import { sendNewOrderTelegramAlert } from './telegram.service.js';
import { trackServerSidePurchase } from './analytics.service.js';
import { getCourierAdapter } from './courier/CourierFactory.js';

const VALID_TRANSITIONS = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED', 'CANCELLED'],
  DELIVERED: [],
  CANCELLED: [],
};

function generateOrderNumber() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `ORD-${datePart}-${randPart}`;
}

function buildItemsSignature(items = []) {
  return [...items]
    .map((i) => `${i.productId}:${i.variantId || ''}:${i.quantity}`)
    .sort()
    .join('|');
}

export async function createOrder(payload, options = {}) {
  const { customer: customerInput, deliveryArea, paymentMethod, note, items, website, sessionId, tracking } = payload;

  // 0a. Honeypot anti-bot guard
  if (website && String(website).trim().length > 0) {
    throw new AppError('Order submission rejected', 400);
  }

  // 0b. Duplicate order guard (same phone + identical items within configurable window)
  if (!options.skipDuplicateCheck) {
    const windowMinutes = Number(process.env.DUPLICATE_ORDER_WINDOW_MINUTES) || 15;
    const cutoff = new Date(Date.now() - windowMinutes * 60 * 1000);
    const recentOrders = await prisma.order.findMany({
      where: {
        shippingPhone: customerInput.phone,
        status: { not: 'CANCELLED' },
        createdAt: { gte: cutoff },
      },
      include: { items: true },
      orderBy: { createdAt: 'desc' },
      take: 5,
    });

    const incomingSig = buildItemsSignature(items);
    const duplicate = recentOrders.find(
      (ord) => buildItemsSignature(ord.items) === incomingSig
    );

    if (duplicate) {
      throw new AppError(
        `A duplicate order (${duplicate.orderNumber}) was already placed recently with this phone number. Please wait a few minutes or contact support.`,
        409
      );
    }
  }

  const order = await prisma.$transaction(async (tx) => {
    // 1. Upsert customer & delivery address
    const { customer, address } = await upsertCustomerForOrderTx(tx, customerInput, deliveryArea);

    // 2. Load products & variants from DB and compute authoritative pricing
    let subtotal = 0;
    let totalDiscount = 0;
    const preparedItems = [];

    for (const reqItem of items) {
      const product = await tx.product.findFirst({
        where: { id: reqItem.productId, isActive: true },
      });

      if (!product) {
        throw new AppError(`Product ${reqItem.productId} not found or inactive`, 404);
      }

      let variant = null;
      if (reqItem.variantId) {
        variant = await tx.productVariant.findFirst({
          where: { id: reqItem.variantId, productId: product.id, isActive: true },
        });
        if (!variant) {
          throw new AppError(`Selected variant not found for ${product.name}`, 404);
        }
      } else {
        const activeVariantCount = await tx.productVariant.count({
          where: { productId: product.id, isActive: true },
        });
        if (activeVariantCount > 0) {
          throw new AppError(`Please select a variant for ${product.name}`, 400);
        }
      }

      const regularPrice = Number(product.price);
      const hasDiscount = product.discountPrice !== null && Number(product.discountPrice) < regularPrice;
      const baseUnitPrice = hasDiscount ? Number(product.discountPrice) : regularPrice;
      const unitDiscount = hasDiscount ? regularPrice - baseUnitPrice : 0;
      const priceDiff = variant ? Number(variant.priceDiff) : 0;
      const unitPrice = Math.max(0, Number((baseUnitPrice + priceDiff).toFixed(2)));
      const lineTotal = Number((unitPrice * reqItem.quantity).toFixed(2));
      const lineDiscount = Number((unitDiscount * reqItem.quantity).toFixed(2));

      subtotal += lineTotal;
      totalDiscount += lineDiscount;

      preparedItems.push({
        productId: product.id,
        variantId: variant ? variant.id : null,
        productName: product.name,
        variantInfo: variant ? `${variant.name}: ${variant.value}` : null,
        quantity: reqItem.quantity,
        unitPrice,
        discountAmount: lineDiscount,
        total: lineTotal,
      });
    }

    subtotal = Number(subtotal.toFixed(2));
    totalDiscount = Number(totalDiscount.toFixed(2));

    // 3. Deduct stock atomically (prevents negative stock)
    await deductStockTx(tx, preparedItems);

    // 4. Calculate delivery charge from StoreSettings
    const deliveryCharge = await calculateDeliveryCharge(deliveryArea, subtotal);
    const total = Number((subtotal + deliveryCharge).toFixed(2));

    // 5. Create Order + OrderItems + initial StatusHistory
    const order = await tx.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        customerId: customer.id,
        addressId: address.id,
        status: 'PENDING',
        deliveryArea,
        deliveryCharge,
        subtotal,
        discountAmount: totalDiscount,
        total,
        paymentMethod: paymentMethod || 'CASH_ON_DELIVERY',
        paymentStatus: 'UNPAID',
        note: note || null,
        shippingName: customerInput.name,
        shippingPhone: customerInput.phone,
        shippingDistrict: customerInput.district,
        deliveryAddress: customerInput.address,
        clientEventId: tracking?.eventId || null,
        ipAddress: options.ipAddress || null,
        items: {
          create: preparedItems,
        },
        statusHistory: {
          create: {
            fromStatus: null,
            toStatus: 'PENDING',
            note: 'Order placed by customer',
          },
        },
      },
      include: {
        items: true,
        statusHistory: { orderBy: { createdAt: 'asc' } },
      },
    });

    return order;
  });

  // Mark matching incomplete order(s) as converted (best-effort)
  try {
    const conditions = [];
    if (sessionId) conditions.push({ sessionId });
    if (customerInput.phone) conditions.push({ phone: customerInput.phone });
    if (conditions.length > 0) {
      await prisma.incompleteOrder.updateMany({
        where: {
          status: { in: ['NEW', 'CONTACTED', 'CONFIRMED'] },
          OR: conditions,
        },
        data: {
          status: 'CONVERTED',
          convertedOrderId: order.id,
        },
      });
    }
  } catch {
    // Non-critical
  }

  // Fire-and-forget Telegram alert & Server-Side CAPI / GA4 MP tracking
  void sendNewOrderTelegramAlert(order);
  void trackServerSidePurchase(order, {
    ...(tracking || {}),
    ipAddress: options.ipAddress,
    userAgent: options.userAgent,
  });

  return order;
}

export async function trackOrderByNumber(orderNumber, normalizedPhone) {
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    select: {
      orderNumber: true,
      status: true,
      deliveryArea: true,
      deliveryCharge: true,
      subtotal: true,
      discountAmount: true,
      total: true,
      paymentMethod: true,
      paymentStatus: true,
      shippingDistrict: true,
      shippingPhone: true,
      customer: {
        select: { phone: true },
      },
      createdAt: true,
      updatedAt: true,
      items: {
        select: {
          productName: true,
          variantInfo: true,
          quantity: true,
          unitPrice: true,
          total: true,
        },
      },
      statusHistory: {
        orderBy: { createdAt: 'asc' },
        select: {
          fromStatus: true,
          toStatus: true,
          note: true,
          createdAt: true,
        },
      },
    },
  });

  const matchesPhone =
    order &&
    (order.shippingPhone === normalizedPhone || order.customer?.phone === normalizedPhone);

  if (!matchesPhone) {
    throw new AppError('Order not found or phone number does not match', 404);
  }

  // Strip internal verification fields before returning
  const { shippingPhone: _sp, customer: _cust, ...safeOrder } = order;
  return safeOrder;
}

export async function listOrders(query = {}, actor = null) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
  const skip = (page - 1) * limit;

  const where = {};
  if (query.status) {
    where.status = query.status;
  }
  if (query.paymentStatus) {
    where.paymentStatus = query.paymentStatus;
  }
  if (query.deliveryArea) {
    where.deliveryArea = query.deliveryArea;
  }
  if (actor?.role === 'STAFF') {
    // Staff only ever see orders assigned to them (enforced server-side)
    where.assignedToId = actor.id;
  } else if (query.assignedTo === 'unassigned') {
    where.assignedToId = null;
  } else if (query.assignedTo) {
    where.assignedToId = query.assignedTo;
  }
  if (query.today === 'true') {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    where.createdAt = { gte: startOfToday };
  } else if (query.dateFrom || query.dateTo) {
    where.createdAt = {};
    if (query.dateFrom) where.createdAt.gte = new Date(query.dateFrom);
    if (query.dateTo) {
      const end = new Date(query.dateTo);
      end.setHours(23, 59, 59, 999);
      where.createdAt.lte = end;
    }
  }
  if (query.search) {
    where.OR = [
      { orderNumber: { contains: query.search } },
      { shippingPhone: { contains: query.search } },
      { shippingName: { contains: query.search } },
      { courierTrackingCode: { contains: query.search } },
    ];
  }

  const isAdmin = actor?.role !== 'STAFF';
  const [total, items, unassignedPending] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        customer: { select: { id: true, name: true, phone: true } },
        assignedTo: { select: { id: true, name: true } },
        _count: { select: { items: true } },
      },
    }),
    isAdmin
      ? prisma.order.count({ where: { assignedToId: null, status: 'PENDING' } })
      : Promise.resolve(null),
  ]);

  return {
    items,
    unassignedPending,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

/** Staff may only touch orders assigned to them. Returns 404 (not 403) so IDs can't be probed. */
export async function assertOrderAccess(orderId, actor) {
  if (!actor || actor.role !== 'STAFF') return;
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    select: { assignedToId: true },
  });
  if (!order || order.assignedToId !== actor.id) {
    throw new AppError('Order not found', 404);
  }
}

export async function assignOrders({ orderIds, count, status = 'PENDING', assigneeId }, actor) {
  let assignee = null;
  if (assigneeId) {
    assignee = await prisma.user.findUnique({
      where: { id: assigneeId },
      select: { id: true, name: true, role: true, isActive: true },
    });
    if (!assignee || !assignee.isActive) {
      throw new AppError('Selected staff member not found or inactive', 404);
    }
  }

  // Pick the orders
  let candidates;
  if (orderIds?.length) {
    candidates = await prisma.order.findMany({
      where: { id: { in: orderIds } },
      select: { id: true, status: true, assignedToId: true },
    });
  } else {
    candidates = await prisma.order.findMany({
      where: { assignedToId: null, status },
      orderBy: { createdAt: 'asc' },
      take: count,
      select: { id: true, status: true, assignedToId: true },
    });
  }

  const FINAL = ['CANCELLED', 'DELIVERED'];
  const eligible = candidates.filter(
    (o) => !FINAL.includes(o.status) && o.assignedToId !== (assigneeId || null)
  );
  const skipped = (orderIds?.length || candidates.length) - eligible.length;

  if (eligible.length === 0) {
    return { assigned: 0, skipped, assignee, requested: count || orderIds?.length || 0 };
  }

  const ids = eligible.map((o) => o.id);
  const note = assignee
    ? `Assigned to ${assignee.name} by ${actor?.name || 'admin'}`
    : `Unassigned by ${actor?.name || 'admin'}`;

  await prisma.$transaction([
    prisma.order.updateMany({
      where: { id: { in: ids } },
      data: { assignedToId: assigneeId || null, assignedAt: assigneeId ? new Date() : null },
    }),
    prisma.orderStatusHistory.createMany({
      data: eligible.map((o) => ({
        orderId: o.id,
        fromStatus: o.status,
        toStatus: o.status,
        note,
        changedById: actor?.id || null,
      })),
    }),
  ]);

  return { assigned: ids.length, skipped, assignee, requested: count || orderIds?.length || 0 };
}

export async function getOrderById(id) {
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      assignedTo: { select: { id: true, name: true } },
      customer: { select: { id: true, name: true, phone: true, email: true } },
      address: true,
      items: {
        include: {
          product: { select: { id: true, name: true, slug: true, sku: true } },
          variant: { select: { id: true, name: true, value: true, sku: true } },
        },
      },
      statusHistory: {
        orderBy: { createdAt: 'asc' },
        include: {
          changedBy: { select: { id: true, name: true, email: true } },
        },
      },
    },
  });

  if (!order) throw new AppError('Order not found', 404);
  return order;
}

export async function updateOrderStatus(orderId, { status: newStatus, note }, adminUserId) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });

    if (!order) {
      throw new AppError('Order not found', 404);
    }

    const allowedNext = VALID_TRANSITIONS[order.status] || [];
    if (!allowedNext.includes(newStatus)) {
      throw new AppError(
        `Invalid status transition from ${order.status} to ${newStatus}`,
        400
      );
    }

    // If transitioning to CANCELLED, restore stock
    if (newStatus === 'CANCELLED') {
      await restoreStockTx(tx, order.items);
    }

    const paymentStatusUpdate =
      newStatus === 'DELIVERED' && order.paymentStatus === 'UNPAID'
        ? 'PAID'
        : order.paymentStatus;

    const updated = await tx.order.update({
      where: { id: orderId },
      data: {
        status: newStatus,
        paymentStatus: paymentStatusUpdate,
        statusHistory: {
          create: {
            fromStatus: order.status,
            toStatus: newStatus,
            note: note || `Status updated to ${newStatus}`,
            changedById: adminUserId || null,
          },
        },
      },
      include: {
        items: true,
        statusHistory: { orderBy: { createdAt: 'asc' } },
      },
    });

    return updated;
  });
}

export async function cancelOrder(orderId, note, adminUserId) {
  return updateOrderStatus(
    orderId,
    { status: 'CANCELLED', note: note || 'Order cancelled by admin' },
    adminUserId
  );
}

export async function updateOrderPaymentStatus(orderId, paymentStatus) {
  const existing = await prisma.order.findUnique({ where: { id: orderId } });
  if (!existing) throw new AppError('Order not found', 404);

  return prisma.order.update({
    where: { id: orderId },
    data: { paymentStatus },
  });
}

export async function dispatchOrderToCourier(orderId, { provider = 'STEADFAST', markShipped = true }, adminUserId) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      customer: { select: { id: true, name: true, phone: true } },
      items: true,
    },
  });

  if (!order) throw new AppError('Order not found', 404);
  if (order.status === 'CANCELLED') {
    throw new AppError('Cancelled orders cannot be dispatched to courier', 400);
  }
  if (order.courierConsignmentId) {
    throw new AppError(`Order already dispatched (Consignment #${order.courierConsignmentId})`, 409);
  }

  const adapter = await getCourierAdapter(provider);
  const parcel = await adapter.createParcel(order);

  // If PENDING and markShipped is enabled, move PENDING -> CONFIRMED -> SHIPPED cleanly
  return prisma.$transaction(async (tx) => {
    const historyEntries = [];
    let nextStatus = order.status;

    if (markShipped && order.status === 'PENDING') {
      historyEntries.push({
        fromStatus: 'PENDING',
        toStatus: 'CONFIRMED',
        note: 'Auto-confirmed on courier dispatch',
        changedById: adminUserId || null,
      });
      historyEntries.push({
        fromStatus: 'CONFIRMED',
        toStatus: 'SHIPPED',
        note: `Dispatched via ${parcel.provider} (Tracking: ${parcel.trackingCode || parcel.consignmentId})`,
        changedById: adminUserId || null,
      });
      nextStatus = 'SHIPPED';
    } else if (markShipped && order.status === 'CONFIRMED') {
      historyEntries.push({
        fromStatus: 'CONFIRMED',
        toStatus: 'SHIPPED',
        note: `Dispatched via ${parcel.provider} (Tracking: ${parcel.trackingCode || parcel.consignmentId})`,
        changedById: adminUserId || null,
      });
      nextStatus = 'SHIPPED';
    }

    return tx.order.update({
      where: { id: orderId },
      data: {
        status: nextStatus,
        courierProvider: parcel.provider,
        courierConsignmentId: parcel.consignmentId,
        courierTrackingCode: parcel.trackingCode,
        courierStatus: parcel.status,
        courierPayload: parcel.raw,
        dispatchedAt: new Date(),
        ...(historyEntries.length > 0 && {
          statusHistory: { create: historyEntries },
        }),
      },
      include: {
        customer: { select: { id: true, name: true, phone: true, email: true } },
        items: true,
        statusHistory: { orderBy: { createdAt: 'asc' } },
      },
    });
  });
}

export async function syncOrderCourierStatus(orderId) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) throw new AppError('Order not found', 404);
  if (!order.courierConsignmentId && !order.courierTrackingCode) {
    throw new AppError('Order has not been dispatched to a courier yet', 400);
  }

  const adapter = await getCourierAdapter(order.courierProvider || 'STEADFAST');
  const result = await adapter.getStatus({
    consignmentId: order.courierConsignmentId,
    trackingCode: order.courierTrackingCode,
  });

  return prisma.order.update({
    where: { id: orderId },
    data: {
      courierStatus: result.status,
      courierPayload: result.raw,
    },
  });
}

export async function checkCourierBalance(provider = 'STEADFAST') {
  const adapter = await getCourierAdapter(provider);
  return adapter.checkBalance();
}

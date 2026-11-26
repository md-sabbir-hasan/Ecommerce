// src/services/order.service.js
import crypto from 'crypto';
import prisma from '../database/client.js';
import { AppError } from '../utils/AppError.js';
import { upsertCustomerForOrderTx } from './customer.service.js';
import { calculateDeliveryCharge } from './settings.service.js';
import { deductStockTx, restoreStockTx } from './inventory.service.js';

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

export async function createOrder(payload) {
  const { customer: customerInput, deliveryArea, paymentMethod, note, items } = payload;

  return prisma.$transaction(async (tx) => {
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

export async function listOrders(query = {}) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
  const skip = (page - 1) * limit;

  const where = {};
  if (query.status) {
    where.status = query.status;
  }
  if (query.deliveryArea) {
    where.deliveryArea = query.deliveryArea;
  }
  if (query.search) {
    where.OR = [
      { orderNumber: { contains: query.search, mode: 'insensitive' } },
      { shippingPhone: { contains: query.search } },
      { shippingName: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  const [total, items] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        customer: { select: { id: true, name: true, phone: true } },
        _count: { select: { items: true } },
      },
    }),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getOrderById(id) {
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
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

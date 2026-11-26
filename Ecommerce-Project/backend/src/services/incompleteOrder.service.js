// src/services/incompleteOrder.service.js
import prisma from '../database/client.js';
import { AppError } from '../utils/AppError.js';
import { isValidBdPhone, normalizeBdPhone } from '../utils/bdPhone.js';
import { createOrder } from './order.service.js';

/**
 * Upserts a customer's draft / abandoned checkout so admins can follow up.
 */
export async function upsertIncompleteOrder(payload, meta = {}) {
  if (payload.website && payload.website.trim().length > 0) {
    throw new AppError('Invalid submission', 400);
  }

  const hasUsefulData =
    Boolean(payload.phone && payload.phone.length >= 6) ||
    Boolean(payload.customerName && payload.customerName.length >= 2) ||
    Boolean(payload.address && payload.address.length >= 5);

  if (!hasUsefulData) {
    return null;
  }

  // Find existing unconverted incomplete order for this sessionId (or phone within 24h)
  const existing = await prisma.incompleteOrder.findFirst({
    where: {
      status: { in: ['NEW', 'CONTACTED', 'CONFIRMED'] },
      OR: [
        { sessionId: payload.sessionId },
        ...(payload.phone && isValidBdPhone(payload.phone) ? [{ phone: payload.phone }] : []),
      ],
    },
    orderBy: { updatedAt: 'desc' },
  });

  const data = {
    sessionId: payload.sessionId,
    ...(payload.customerName !== undefined && { customerName: payload.customerName || null }),
    ...(payload.phone !== undefined && { phone: payload.phone || null }),
    ...(payload.email !== undefined && { email: payload.email || null }),
    ...(payload.address !== undefined && { address: payload.address || null }),
    ...(payload.district !== undefined && { district: payload.district || null }),
    ...(payload.deliveryArea !== undefined && { deliveryArea: payload.deliveryArea || null }),
    ...(payload.note !== undefined && { note: payload.note || null }),
    ...(payload.items !== undefined && { items: payload.items }),
    ...(payload.subtotal !== undefined && { subtotal: payload.subtotal }),
    ...(payload.deliveryCharge !== undefined && { deliveryCharge: payload.deliveryCharge }),
    ...(payload.total !== undefined && { total: payload.total }),
    source: payload.source || 'checkout_form',
    ...(meta.ipAddress && { ipAddress: meta.ipAddress }),
    ...(meta.userAgent && { userAgent: meta.userAgent }),
  };

  if (existing) {
    return prisma.incompleteOrder.update({
      where: { id: existing.id },
      data,
    });
  }

  return prisma.incompleteOrder.create({
    data: {
      ...data,
      status: 'NEW',
    },
  });
}

export async function markIncompleteOrderConverted({ sessionId, phone, orderId }) {
  const conditions = [];
  if (sessionId) conditions.push({ sessionId });
  if (phone) conditions.push({ phone });
  if (conditions.length === 0) return;

  await prisma.incompleteOrder.updateMany({
    where: {
      status: { in: ['NEW', 'CONTACTED', 'CONFIRMED'] },
      OR: conditions,
    },
    data: {
      status: 'CONVERTED',
      convertedOrderId: orderId,
    },
  });
}

export async function listIncompleteOrders(query = {}) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
  const skip = (page - 1) * limit;

  const where = {};
  if (query.status) {
    where.status = query.status;
  }
  if (query.search) {
    where.OR = [
      { customerName: { contains: query.search, mode: 'insensitive' } },
      { phone: { contains: query.search } },
      { district: { contains: query.search, mode: 'insensitive' } },
      { address: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  const [total, items] = await Promise.all([
    prisma.incompleteOrder.count({ where }),
    prisma.incompleteOrder.findMany({
      where,
      skip,
      take: limit,
      orderBy: { updatedAt: 'desc' },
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

export async function getIncompleteOrderById(id) {
  const record = await prisma.incompleteOrder.findUnique({ where: { id } });
  if (!record) throw new AppError('Incomplete order not found', 404);
  return record;
}

export async function updateIncompleteOrder(id, data) {
  const existing = await prisma.incompleteOrder.findUnique({ where: { id } });
  if (!existing) throw new AppError('Incomplete order not found', 404);

  return prisma.incompleteOrder.update({
    where: { id },
    data: {
      ...(data.status !== undefined && { status: data.status }),
      ...(data.callNotes !== undefined && { callNotes: data.callNotes }),
      ...(data.customerName !== undefined && { customerName: data.customerName }),
      ...(data.phone !== undefined && { phone: data.phone }),
      ...(data.address !== undefined && { address: data.address }),
      ...(data.district !== undefined && { district: data.district }),
      ...(data.deliveryArea !== undefined && { deliveryArea: data.deliveryArea }),
      ...(data.logCall && {
        callAttempts: { increment: 1 },
        lastCalledAt: new Date(),
        ...(data.status === undefined && existing.status === 'NEW' ? { status: 'CONTACTED' } : {}),
      }),
    },
  });
}

export async function convertIncompleteOrderToOrder(id) {
  const record = await prisma.incompleteOrder.findUnique({ where: { id } });
  if (!record) throw new AppError('Incomplete order not found', 404);
  if (record.status === 'CONVERTED' && record.convertedOrderId) {
    throw new AppError('This incomplete order has already been converted', 400);
  }

  const normalizedPhone = normalizeBdPhone(record.phone || '');
  if (!isValidBdPhone(normalizedPhone)) {
    throw new AppError('Valid Bangladesh mobile number (01XXXXXXXXX) is required before converting', 400);
  }
  if (!record.customerName || record.customerName.trim().length < 2) {
    throw new AppError('Customer name is required before converting', 400);
  }
  if (!record.address || record.address.trim().length < 5) {
    throw new AppError('Delivery address (min 5 chars) is required before converting', 400);
  }

  const items = Array.isArray(record.items) ? record.items : [];
  if (items.length === 0) {
    throw new AppError('No product items saved on this incomplete order', 400);
  }

  const order = await createOrder(
    {
      customer: {
        name: record.customerName.trim(),
        phone: normalizedPhone,
        email: record.email || undefined,
        address: record.address.trim(),
        district: record.district?.trim() || 'Dhaka',
      },
      deliveryArea: record.deliveryArea || 'INSIDE_DHAKA',
      paymentMethod: 'CASH_ON_DELIVERY',
      note: record.note || `Converted from incomplete order (${record.callNotes || 'phone confirmed'})`,
      items: items.map((i) => ({
        productId: i.productId,
        variantId: i.variantId || null,
        quantity: Number(i.quantity) || 1,
      })),
      sessionId: record.sessionId || undefined,
    },
    { skipDuplicateCheck: true }
  );

  await prisma.incompleteOrder.update({
    where: { id },
    data: {
      status: 'CONVERTED',
      convertedOrderId: order.id,
    },
  });

  return order;
}

export async function deleteIncompleteOrder(id) {
  const existing = await prisma.incompleteOrder.findUnique({ where: { id } });
  if (!existing) throw new AppError('Incomplete order not found', 404);
  await prisma.incompleteOrder.delete({ where: { id } });
  return { id, deleted: true };
}

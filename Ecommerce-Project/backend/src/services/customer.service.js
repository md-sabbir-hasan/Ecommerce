// src/services/customer.service.js
import prisma from '../database/client.js';
import { AppError } from '../utils/AppError.js';

export async function createOrGetCustomer(data) {
  const existing = await prisma.customer.findUnique({
    where: { phone: data.phone },
    include: { addresses: true },
  });

  if (existing) {
    throw new AppError('A customer with this mobile number already exists', 409);
  }

  return prisma.$transaction(async (tx) => {
    const customer = await tx.customer.create({
      data: {
        name: data.name,
        phone: data.phone,
        email: data.email || null,
        address: data.address,
        district: data.district,
        area: data.area,
        addresses: {
          create: data.addresses?.length
            ? data.addresses
            : [
                {
                  label: 'Home',
                  recipientName: data.name,
                  phone: data.phone,
                  addressLine: data.address,
                  district: data.district,
                  area: data.area,
                  isDefault: true,
                },
              ],
        },
      },
      include: { addresses: true },
    });

    return customer;
  });
}

export async function upsertCustomerForOrderTx(tx, customerData, deliveryArea) {
  const existing = await tx.customer.findUnique({
    where: { phone: customerData.phone },
    include: { addresses: true },
  });

  if (existing) {
    // Update primary snapshot and create address if new
    const customer = await tx.customer.update({
      where: { id: existing.id },
      data: {
        name: customerData.name,
        email: customerData.email || existing.email,
        address: customerData.address,
        district: customerData.district,
        area: deliveryArea,
      },
    });

    const matchingAddress = existing.addresses.find(
      (a) =>
        a.addressLine.toLowerCase() === customerData.address.toLowerCase() &&
        a.district.toLowerCase() === customerData.district.toLowerCase()
    );

    const address =
      matchingAddress ||
      (await tx.address.create({
        data: {
          customerId: customer.id,
          label: 'Delivery',
          recipientName: customerData.name,
          phone: customerData.phone,
          addressLine: customerData.address,
          district: customerData.district,
          thana: customerData.thana || null,
          area: deliveryArea,
          isDefault: existing.addresses.length === 0,
        },
      }));

    return { customer, address };
  }

  const customer = await tx.customer.create({
    data: {
      name: customerData.name,
      phone: customerData.phone,
      email: customerData.email || null,
      address: customerData.address,
      district: customerData.district,
      area: deliveryArea,
      addresses: {
        create: {
          label: 'Home',
          recipientName: customerData.name,
          phone: customerData.phone,
          addressLine: customerData.address,
          district: customerData.district,
          thana: customerData.thana || null,
          area: deliveryArea,
          isDefault: true,
        },
      },
    },
    include: { addresses: true },
  });

  return { customer, address: customer.addresses[0] };
}

export async function listCustomers(query = {}) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
  const skip = (page - 1) * limit;

  const where = {};
  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: 'insensitive' } },
      { phone: { contains: query.search } },
      { email: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  const [total, items] = await Promise.all([
    prisma.customer.count({ where }),
    prisma.customer.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { orders: true, addresses: true } },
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

export async function getCustomerById(id) {
  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      addresses: { where: { isActive: true }, orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }] },
      orders: {
        orderBy: { createdAt: 'desc' },
        take: 20,
        select: {
          id: true,
          orderNumber: true,
          status: true,
          total: true,
          createdAt: true,
        },
      },
    },
  });

  if (!customer) throw new AppError('Customer not found', 404);
  return customer;
}

export async function updateCustomer(id, data) {
  const existing = await prisma.customer.findUnique({ where: { id } });
  if (!existing) throw new AppError('Customer not found', 404);

  if (data.phone && data.phone !== existing.phone) {
    const duplicate = await prisma.customer.findUnique({ where: { phone: data.phone } });
    if (duplicate) throw new AppError('Another customer already uses this mobile number', 409);
  }

  return prisma.$transaction(async (tx) => {
    if (data.addAddress) {
      if (data.addAddress.isDefault) {
        await tx.address.updateMany({
          where: { customerId: id },
          data: { isDefault: false },
        });
      }
      await tx.address.create({
        data: {
          customerId: id,
          ...data.addAddress,
        },
      });
    }

    return tx.customer.update({
      where: { id },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.phone !== undefined && { phone: data.phone }),
        ...(data.email !== undefined && { email: data.email || null }),
        ...(data.address !== undefined && { address: data.address }),
        ...(data.district !== undefined && { district: data.district }),
        ...(data.area !== undefined && { area: data.area }),
        ...(data.isActive !== undefined && { isActive: data.isActive }),
      },
      include: { addresses: { where: { isActive: true } } },
    });
  });
}

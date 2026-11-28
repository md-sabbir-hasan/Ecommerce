// src/services/user.service.js — Staff account management (ADMIN only)
import bcrypt from 'bcryptjs';
import prisma from '../database/client.js';
import { AppError } from '../utils/AppError.js';

const OPEN_STATUSES = ['PENDING', 'CONFIRMED', 'SHIPPED'];

const STAFF_SELECT = {
  id: true,
  name: true,
  email: true,
  role: true,
  isActive: true,
  createdAt: true,
};

export async function listStaff() {
  const [staff, grouped] = await Promise.all([
    prisma.user.findMany({
      where: { role: 'STAFF' },
      select: STAFF_SELECT,
      orderBy: [{ isActive: 'desc' }, { name: 'asc' }],
    }),
    prisma.order.groupBy({
      by: ['assignedToId', 'status'],
      where: { assignedToId: { not: null } },
      _count: { _all: true },
    }),
  ]);

  const stats = {};
  for (const g of grouped) {
    const s = (stats[g.assignedToId] ||= { total: 0, open: 0 });
    s.total += g._count._all;
    if (OPEN_STATUSES.includes(g.status)) s.open += g._count._all;
  }

  return staff.map((u) => ({
    ...u,
    assignedTotal: stats[u.id]?.total || 0,
    assignedOpen: stats[u.id]?.open || 0,
  }));
}

export async function createStaff({ name, email, password }) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new AppError('A user with this email already exists', 409);

  const passwordHash = await bcrypt.hash(password, 12);
  return prisma.user.create({
    data: { name, email, passwordHash, role: 'STAFF', isActive: true },
    select: STAFF_SELECT,
  });
}

export async function updateStaff(id, { name, isActive, password }) {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user || user.role !== 'STAFF') throw new AppError('Staff member not found', 404);

  const data = {};
  if (name !== undefined) data.name = name;
  if (isActive !== undefined) data.isActive = isActive;
  if (password) data.passwordHash = await bcrypt.hash(password, 12);

  const updated = await prisma.user.update({ where: { id }, data, select: STAFF_SELECT });

  // Deactivated or password reset → force sign-out everywhere
  if (isActive === false || password) {
    await prisma.refreshToken.updateMany({
      where: { userId: id, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  return updated;
}

// src/services/dashboard.service.js — Admin dashboard statistics & sales overview
import prisma from '../database/client.js';

export async function getDashboardOverview() {
  const now = new Date();
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);

  const startOfYesterday = new Date(startOfToday);
  startOfYesterday.setDate(startOfYesterday.getDate() - 1);

  const fourteenDaysAgo = new Date(startOfToday);
  fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 13);

  const [
    totalOrders,
    todayOrdersCount,
    yesterdayOrdersCount,
    statusCountsRaw,
    totalRevenueAgg,
    todayRevenueAgg,
    yesterdayRevenueAgg,
    totalCustomers,
    incompleteCountsRaw,
    lowStockProducts,
    todayOrdersList,
    recentOrders14d,
  ] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({ where: { createdAt: { gte: startOfToday } } }),
    prisma.order.count({
      where: { createdAt: { gte: startOfYesterday, lt: startOfToday } },
    }),
    prisma.order.groupBy({
      by: ['status'],
      _count: { _all: true },
    }),
    prisma.order.aggregate({
      where: { status: { not: 'CANCELLED' } },
      _sum: { total: true },
    }),
    prisma.order.aggregate({
      where: { createdAt: { gte: startOfToday }, status: { not: 'CANCELLED' } },
      _sum: { total: true },
    }),
    prisma.order.aggregate({
      where: {
        createdAt: { gte: startOfYesterday, lt: startOfToday },
        status: { not: 'CANCELLED' },
      },
      _sum: { total: true },
    }),
    prisma.customer.count({ where: { isActive: true } }),
    prisma.incompleteOrder.groupBy({
      by: ['status'],
      _count: { _all: true },
    }),
    prisma.product.findMany({
      where: { isActive: true, stock: { lte: 10 } },
      orderBy: { stock: 'asc' },
      take: 6,
      select: { id: true, name: true, slug: true, sku: true, stock: true },
    }),
    prisma.order.findMany({
      where: { createdAt: { gte: startOfToday } },
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: {
        customer: { select: { id: true, name: true, phone: true } },
        _count: { select: { items: true } },
      },
    }),
    prisma.order.findMany({
      where: { createdAt: { gte: fourteenDaysAgo } },
      select: { createdAt: true, total: true, status: true },
      orderBy: { createdAt: 'asc' },
    }),
  ]);

  const statusBreakdown = {
    PENDING: 0,
    CONFIRMED: 0,
    SHIPPED: 0,
    DELIVERED: 0,
    CANCELLED: 0,
  };
  for (const row of statusCountsRaw) {
    statusBreakdown[row.status] = row._count._all;
  }

  const incompleteBreakdown = {
    NEW: 0,
    CONTACTED: 0,
    CONFIRMED: 0,
    CONVERTED: 0,
    CANCELLED: 0,
  };
  for (const row of incompleteCountsRaw) {
    incompleteBreakdown[row.status] = row._count._all;
  }

  // Build 14-day sales series (local date keys YYYY-MM-DD)
  const dailyMap = new Map();
  for (let i = 0; i < 14; i++) {
    const d = new Date(fourteenDaysAgo);
    d.setDate(d.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    dailyMap.set(key, {
      date: key,
      label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      orders: 0,
      revenue: 0,
      cancelled: 0,
    });
  }

  for (const o of recentOrders14d) {
    const key = new Date(o.createdAt).toISOString().slice(0, 10);
    const bucket = dailyMap.get(key);
    if (!bucket) continue;
    bucket.orders += 1;
    if (o.status === 'CANCELLED') {
      bucket.cancelled += 1;
    } else {
      bucket.revenue += Number(o.total || 0);
    }
  }

  const salesSeries = Array.from(dailyMap.values()).map((d) => ({
    ...d,
    revenue: Number(d.revenue.toFixed(2)),
  }));

  const todayRevenue = Number(todayRevenueAgg._sum.total || 0);
  const yesterdayRevenue = Number(yesterdayRevenueAgg._sum.total || 0);
  const totalRevenue = Number(totalRevenueAgg._sum.total || 0);

  return {
    kpis: {
      totalOrders,
      todayOrders: todayOrdersCount,
      yesterdayOrders: yesterdayOrdersCount,
      totalRevenue: Number(totalRevenue.toFixed(2)),
      todayRevenue: Number(todayRevenue.toFixed(2)),
      yesterdayRevenue: Number(yesterdayRevenue.toFixed(2)),
      totalCustomers,
      pendingOrders: statusBreakdown.PENDING,
      activeIncompleteOrders: incompleteBreakdown.NEW + incompleteBreakdown.CONTACTED,
    },
    statusBreakdown,
    incompleteBreakdown,
    salesSeries,
    todayOrders: todayOrdersList,
    lowStockProducts,
  };
}

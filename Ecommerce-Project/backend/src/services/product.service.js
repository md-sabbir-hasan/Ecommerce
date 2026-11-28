// src/services/product.service.js
import prisma from '../database/client.js';
import { AppError } from '../utils/AppError.js';
import { slugify } from '../utils/slugify.js';
import { syncInventoryTx } from './inventory.service.js';

function computePricing(product) {
  const price = Number(product.price);
  const discountPrice = product.discountPrice !== null ? Number(product.discountPrice) : null;
  const hasDiscount = discountPrice !== null && discountPrice < price;
  const effectivePrice = hasDiscount ? discountPrice : price;
  const discountAmount = hasDiscount ? Number((price - discountPrice).toFixed(2)) : 0;
  const discountPercent = hasDiscount ? Math.round((discountAmount / price) * 100) : 0;

  return {
    ...product,
    effectivePrice,
    discountAmount,
    discountPercent,
  };
}

export async function listProducts(query = {}) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 12));
  const skip = (page - 1) * limit;

  const where = {};

  if (query.includeInactive !== 'true') {
    where.isActive = true;
  } else if (query.isActive !== undefined) {
    where.isActive = query.isActive === 'true';
  }

  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: 'insensitive' } },
      { sku: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  if (query.category) {
    where.category = {
      OR: [{ id: query.category }, { slug: query.category }],
    };
  }

  if (query.featured === 'true') {
    where.isFeatured = true;
  }

  const allowedSortFields = ['createdAt', 'price', 'name', 'stock'];
  const sortBy = allowedSortFields.includes(query.sortBy) ? query.sortBy : 'createdAt';
  const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc';

  const [total, items] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }] },
        variants: {
          ...(query.includeInactiveVariants === 'true' ? {} : { where: { isActive: true } }),
          orderBy: { createdAt: 'asc' },
        },
      },
    }),
  ]);

  return {
    items: items.map(computePricing),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getProductBySlug(slug, includeInactive = false) {
  const product = await prisma.product.findFirst({
    where: {
      slug,
      ...(includeInactive ? {} : { isActive: true }),
    },
    include: {
      category: { select: { id: true, name: true, slug: true } },
      images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }] },
      variants: { where: { isActive: true }, orderBy: { createdAt: 'asc' } },
    },
  });

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  return computePricing(product);
}

export async function listCategories(includeInactive = false) {
  return prisma.category.findMany({
    where: includeInactive ? {} : { isActive: true },
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    include: {
      _count: { select: { products: { where: { isActive: true } } } },
    },
  });
}

export async function createCategory(data) {
  const slug = data.slug ? slugify(data.slug) : slugify(data.name);
  return prisma.category.create({
    data: {
      name: data.name,
      slug,
      description: data.description || null,
      imageUrl: data.imageUrl || null,
      sortOrder: data.sortOrder ?? 0,
      isActive: data.isActive ?? true,
    },
  });
}

export async function createProduct(data) {
  if (data.discountPrice !== undefined && data.discountPrice !== null && data.discountPrice >= data.price) {
    throw new AppError('Discount price must be less than regular price', 400);
  }

  const slug = data.slug ? slugify(data.slug) : slugify(data.name);

  if (data.categoryId) {
    const cat = await prisma.category.findUnique({ where: { id: data.categoryId } });
    if (!cat) throw new AppError('Category not found', 404);
  }

  const hasVariants = Array.isArray(data.variants) && data.variants.length > 0;
  const computedStock = hasVariants
    ? data.variants
        .filter((v) => v.isActive !== false)
        .reduce((sum, v) => sum + (v.stock ?? 0), 0)
    : data.stock ?? 0;

  const created = await prisma.$transaction(async (tx) => {
    const product = await tx.product.create({
      data: {
        name: data.name,
        slug,
        sku: data.sku || null,
        shortDescription: data.shortDescription || null,
        description: data.description || null,
        price: data.price,
        discountPrice: data.discountPrice ?? null,
        stock: computedStock,
        isActive: data.isActive ?? true,
        isFeatured: data.isFeatured ?? false,
        categoryId: data.categoryId || null,
        landingContent: data.landingContent ?? undefined,
        images: data.images?.length
          ? {
              create: data.images.map((img, idx) => ({
                url: img.url,
                altText: img.altText || data.name,
                isPrimary: img.isPrimary ?? idx === 0,
                sortOrder: img.sortOrder ?? idx,
              })),
            }
          : undefined,
        variants: data.variants?.length
          ? {
              create: data.variants.map((v) => ({
                sku: v.sku || null,
                name: v.name,
                value: v.value,
                stock: v.stock ?? 0,
                priceDiff: v.priceDiff ?? 0,
                isActive: v.isActive ?? true,
              })),
            }
          : undefined,
      },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }] },
        variants: true,
      },
    });

    await syncInventoryTx(tx, { productId: product.id, variantId: null, quantity: product.stock });
    for (const v of product.variants) {
      await syncInventoryTx(tx, { productId: product.id, variantId: v.id, quantity: v.stock });
    }

    return product;
  });

  return computePricing(created);
}

export async function updateProduct(id, data) {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) throw new AppError('Product not found', 404);

  const effectivePrice = data.price ?? Number(existing.price);
  if (
    data.discountPrice !== undefined &&
    data.discountPrice !== null &&
    data.discountPrice >= effectivePrice
  ) {
    throw new AppError('Discount price must be less than regular price', 400);
  }

  if (data.categoryId) {
    const cat = await prisma.category.findUnique({ where: { id: data.categoryId } });
    if (!cat) throw new AppError('Category not found', 404);
  }

  const updated = await prisma.$transaction(async (tx) => {
    if (Array.isArray(data.images)) {
      await tx.productImage.deleteMany({ where: { productId: id } });
    }

    if (Array.isArray(data.variants)) {
      // Soft-deactivate old variants not in payload or replace if no orderItems reference them
      await tx.productVariant.deleteMany({
        where: { productId: id, orderItems: { none: {} } },
      });
    }

    const product = await tx.product.update({
      where: { id },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.slug !== undefined && { slug: slugify(data.slug) }),
        ...(data.sku !== undefined && { sku: data.sku }),
        ...(data.shortDescription !== undefined && { shortDescription: data.shortDescription }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.price !== undefined && { price: data.price }),
        ...(data.discountPrice !== undefined && { discountPrice: data.discountPrice }),
        ...(data.stock !== undefined && { stock: data.stock }),
        ...(data.isActive !== undefined && { isActive: data.isActive }),
        ...(data.isFeatured !== undefined && { isFeatured: data.isFeatured }),
        ...(data.categoryId !== undefined && { categoryId: data.categoryId }),
        ...(data.landingContent !== undefined && { landingContent: data.landingContent }),
        ...(Array.isArray(data.images) && {
          images: {
            create: data.images.map((img, idx) => ({
              url: img.url,
              altText: img.altText || data.name || existing.name,
              isPrimary: img.isPrimary ?? idx === 0,
              sortOrder: img.sortOrder ?? idx,
            })),
          },
        }),
      },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }] },
        variants: true,
      },
    });

    if (Array.isArray(data.variants)) {
      for (const v of data.variants) {
        if (v.id) {
          const updatedVar = await tx.productVariant.update({
            where: { id: v.id },
            data: {
              sku: v.sku || null,
              name: v.name,
              value: v.value,
              stock: v.stock ?? 0,
              priceDiff: v.priceDiff ?? 0,
              isActive: v.isActive ?? true,
            },
          });
          await syncInventoryTx(tx, { productId: id, variantId: updatedVar.id, quantity: updatedVar.stock });
        } else {
          const createdVar = await tx.productVariant.create({
            data: {
              productId: id,
              sku: v.sku || null,
              name: v.name,
              value: v.value,
              stock: v.stock ?? 0,
              priceDiff: v.priceDiff ?? 0,
              isActive: v.isActive ?? true,
            },
          });
          await syncInventoryTx(tx, { productId: id, variantId: createdVar.id, quantity: createdVar.stock });
        }
      }
    }

    // Enforce aggregate stock consistency if product has active variants
    const activeVariants = await tx.productVariant.findMany({
      where: { productId: id, isActive: true },
      select: { stock: true },
    });

    if (activeVariants.length > 0) {
      const aggregateStock = activeVariants.reduce((sum, v) => sum + v.stock, 0);
      await tx.product.update({
        where: { id },
        data: { stock: aggregateStock },
      });
      await syncInventoryTx(tx, { productId: id, variantId: null, quantity: aggregateStock });
    } else if (data.stock !== undefined) {
      await syncInventoryTx(tx, { productId: id, variantId: null, quantity: product.stock });
    }

    return tx.product.findUnique({
      where: { id },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }] },
        variants: { orderBy: { createdAt: 'asc' } },
      },
    });
  });

  return computePricing(updated);
}

export async function updateProductStatus(id, isActive) {
  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) throw new AppError('Product not found', 404);

  return prisma.product.update({
    where: { id },
    data: { isActive },
  });
}

export async function deleteProduct(id) {
  const existing = await prisma.product.findUnique({
    where: { id },
    include: { _count: { select: { orderItems: true } } },
  });
  if (!existing) throw new AppError('Product not found', 404);

  // Soft delete to preserve order history integrity
  await prisma.product.update({
    where: { id },
    data: { isActive: false },
  });

  return { id, deleted: true, softDeleted: true };
}

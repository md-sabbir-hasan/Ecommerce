// src/services/inventory.service.js
import prisma from '../database/client.js';
import { AppError } from '../utils/AppError.js';

/**
 * Syncs or creates an Inventory row inside a transaction.
 */
export async function syncInventoryTx(tx, { productId, variantId = null, quantity }) {
  const existing = await tx.inventory.findFirst({
    where: { productId, variantId },
  });

  if (existing) {
    return tx.inventory.update({
      where: { id: existing.id },
      data: { quantity },
    });
  }

  return tx.inventory.create({
    data: { productId, variantId, quantity },
  });
}

/**
 * Atomically checks and deducts stock for order items inside a transaction.
 * Prevents negative stock.
 */
export async function deductStockTx(tx, items) {
  for (const item of items) {
    const { productId, variantId, quantity, productName } = item;

    if (variantId) {
      const updatedVariant = await tx.productVariant.updateMany({
        where: {
          id: variantId,
          productId,
          isActive: true,
          stock: { gte: quantity },
        },
        data: { stock: { decrement: quantity } },
      });

      if (updatedVariant.count === 0) {
        throw new AppError(`Insufficient stock for ${productName} (selected variant)`, 400);
      }

      const variant = await tx.productVariant.findUnique({ where: { id: variantId } });
      await syncInventoryTx(tx, { productId, variantId, quantity: variant.stock });

      // Keep product aggregate stock consistent atomically
      const prodUpdated = await tx.product.updateMany({
        where: { id: productId, stock: { gte: quantity } },
        data: { stock: { decrement: quantity } },
      });
      if (prodUpdated.count > 0) {
        const prod = await tx.product.findUnique({ where: { id: productId } });
        await syncInventoryTx(tx, { productId, variantId: null, quantity: prod.stock });
      } else {
        // Resync from active variants sum if aggregate was previously out of sync
        const agg = await tx.productVariant.aggregate({
          where: { productId, isActive: true },
          _sum: { stock: true },
        });
        const syncedStock = agg._sum.stock ?? 0;
        await tx.product.update({
          where: { id: productId },
          data: { stock: syncedStock },
        });
        await syncInventoryTx(tx, { productId, variantId: null, quantity: syncedStock });
      }
    } else {
      const updatedProduct = await tx.product.updateMany({
        where: {
          id: productId,
          isActive: true,
          stock: { gte: quantity },
        },
        data: { stock: { decrement: quantity } },
      });

      if (updatedProduct.count === 0) {
        throw new AppError(`Insufficient stock for ${productName}`, 400);
      }

      const prod = await tx.product.findUnique({ where: { id: productId } });
      await syncInventoryTx(tx, { productId, variantId: null, quantity: prod.stock });
    }
  }
}

/**
 * Restores stock when a valid order is cancelled.
 */
export async function restoreStockTx(tx, items) {
  for (const item of items) {
    const { productId, variantId, quantity } = item;

    if (variantId) {
      const variant = await tx.productVariant.update({
        where: { id: variantId },
        data: { stock: { increment: quantity } },
      });
      await syncInventoryTx(tx, { productId, variantId, quantity: variant.stock });
    }

    const prod = await tx.product.update({
      where: { id: productId },
      data: { stock: { increment: quantity } },
    });
    await syncInventoryTx(tx, { productId, variantId: null, quantity: prod.stock });
  }
}

/**
 * Checks stock availability for a product/variant (non-transactional helper).
 */
export async function checkStockAvailability(productId, variantId, quantity) {
  if (variantId) {
    const variant = await prisma.productVariant.findFirst({
      where: { id: variantId, productId, isActive: true },
    });
    if (!variant) throw new AppError('Product variant not found', 404);
    return variant.stock >= quantity;
  }

  const product = await prisma.product.findFirst({
    where: { id: productId, isActive: true },
  });
  if (!product) throw new AppError('Product not found', 404);
  return product.stock >= quantity;
}

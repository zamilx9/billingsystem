import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { AuthRequest } from '../middleware/auth';
import { getPagination } from '../utils/pagination';

export async function getInventoryLogs(req: Request, res: Response) {
  const { productId, includeTotal } = req.query;
  const { page, limit, skip, take } = getPagination(req);
  const shouldCount = includeTotal !== 'false';
  const where = productId ? { productId: String(productId) } : {};

  const logs = await prisma.inventoryLog.findMany({
    where,
    select: {
      id: true,
      productId: true,
      actionType: true,
      quantityChanged: true,
      previousStock: true,
      newStock: true,
      remarks: true,
      performedBy: true,
      createdAt: true,
      product: { select: { productName: true, expiryDate: true } },
      performer: { select: { fullName: true } },
    },
    orderBy: { createdAt: 'desc' },
    skip,
    take,
  });

  const total = shouldCount ? await prisma.inventoryLog.count({ where }) : undefined;

  res.json({ logs, total, page, limit });
}

export async function manualAdjustment(req: AuthRequest, res: Response) {
  const { productId, quantityChanged, remarks } = req.body;
  if (!productId || quantityChanged === undefined) return res.status(400).json({ message: 'productId and quantityChanged required' });

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) return res.status(404).json({ message: 'Product not found' });

  const newStock = Number(product.currentStock) + Number(quantityChanged);
  if (newStock < 0) return res.status(400).json({ message: 'Stock cannot go below zero' });

  await prisma.$transaction([
    prisma.product.update({ where: { id: productId }, data: { currentStock: newStock } }),
    prisma.inventoryLog.create({
      data: {
        productId,
        actionType: 'manual_adjustment',
        quantityChanged,
        previousStock: product.currentStock,
        newStock,
        remarks,
        performedBy: req.user!.id,
      },
    }),
  ]);

  // Check for low-stock alert
  if (newStock <= Number(product.reorderLevel)) {
    await prisma.stockAlert.create({ data: { productId, alertType: 'low_stock', thresholdValue: product.reorderLevel, resolved: false } });
  }

  res.json({ message: 'Stock adjusted', newStock });
}

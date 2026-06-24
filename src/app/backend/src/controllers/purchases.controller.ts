import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { AuthRequest } from '../middleware/auth';
import { getPagination, setPaginationHeaders } from '../utils/pagination';

export async function getPurchases(req: Request, res: Response) {
  const { page, limit, skip, take } = getPagination(req);
  const [purchases, total] = await prisma.$transaction([
    prisma.purchase.findMany({
      select: {
        id: true,
        supplierId: true,
        purchaseInvoiceNumber: true,
        totalAmount: true,
        paymentStatus: true,
        notes: true,
        createdBy: true,
        createdAt: true,
        supplier: { select: { id: true, supplierName: true, phone: true } },
        items: {
          select: {
            id: true,
            productId: true,
            quantity: true,
            purchasePrice: true,
            gstAmount: true,
            totalAmount: true,
            product: { select: { id: true, productName: true, sku: true, barcode: true, unitType: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    }),
    prisma.purchase.count(),
  ]);
  setPaginationHeaders(res, page, limit, total);
  res.json(purchases);
}

export async function createPurchase(req: AuthRequest, res: Response) {
  const { supplierId, purchaseInvoiceNumber, items, paymentStatus, notes } = req.body;
  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'At least one item required' });
  }

  const totalAmount = items.reduce((sum: number, item: any) => sum + Number(item.totalAmount), 0);

  const purchase = await prisma.$transaction(async (tx) => {
    const p = await tx.purchase.create({
      data: {
        supplierId,
        purchaseInvoiceNumber,
        totalAmount,
        paymentStatus: paymentStatus || 'paid',
        notes,
        createdBy: req.user!.id,
        items: {
          create: items.map((item: any) => ({
            productId: item.productId,
            quantity: item.quantity,
            purchasePrice: item.purchasePrice,
            gstAmount: item.gstAmount || 0,
            totalAmount: item.totalAmount,
          })),
        },
      },
      include: { items: true },
    });

    for (const item of items) {
      const product = await tx.product.findUnique({ where: { id: item.productId } });
      if (!product) continue;
      const newStock = Number(product.currentStock) + Number(item.quantity);
      await tx.product.update({ where: { id: item.productId }, data: { currentStock: newStock } });
      await tx.inventoryLog.create({
        data: {
          productId: item.productId,
          actionType: 'purchase',
          quantityChanged: item.quantity,
          previousStock: product.currentStock,
          newStock,
          remarks: `Purchase ${p.id}`,
          performedBy: req.user!.id,
        },
      });
    }

    return p;
  });

  res.status(201).json(purchase);
}

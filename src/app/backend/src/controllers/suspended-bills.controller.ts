import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { AuthRequest } from '../middleware/auth';
import { getPagination, setPaginationHeaders } from '../utils/pagination';

export async function getSuspendedBills(req: AuthRequest, res: Response) {
  const { page, limit, skip, take } = getPagination(req);
  // Auto-delete expired bills
  await prisma.suspendedBill.deleteMany({ where: { expiresAt: { lt: new Date() } } });

  const where = { cashierId: req.user!.id };
  const [bills, total] = await prisma.$transaction([
    prisma.suspendedBill.findMany({
      where,
      select: {
        id: true,
        cashierId: true,
        customerId: true,
        cartData: true,
        subtotal: true,
        expiresAt: true,
        createdAt: true,
        customer: { select: { customerName: true, phone: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    }),
    prisma.suspendedBill.count({ where }),
  ]);
  setPaginationHeaders(res, page, limit, total);
  res.json(bills);
}

export async function suspendBill(req: AuthRequest, res: Response) {
  const { customerId, cartData, subtotal } = req.body;
  if (!cartData) return res.status(400).json({ message: 'cartData required' });

  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const bill = await prisma.suspendedBill.create({
    data: { cashierId: req.user!.id, customerId, cartData, subtotal, expiresAt },
  });
  res.status(201).json(bill);
}

export async function resumeBill(req: AuthRequest, res: Response) {
  const bill = await prisma.suspendedBill.findUnique({ where: { id: req.params.id } });
  if (!bill) return res.status(404).json({ message: 'Suspended bill not found' });
  if (bill.expiresAt < new Date()) return res.status(400).json({ message: 'Bill has expired' });

  await prisma.suspendedBill.delete({ where: { id: req.params.id } });
  res.json({ message: 'Bill resumed', cartData: bill.cartData, customerId: bill.customerId });
}

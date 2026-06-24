import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { AuthRequest } from '../middleware/auth';
import { getPagination, setPaginationHeaders } from '../utils/pagination';

export async function getShifts(req: AuthRequest, res: Response) {
  const where = req.user!.role === 'cashier' ? { cashierId: req.user!.id } : {};
  const { page, limit, skip, take } = getPagination(req);
  const [shifts, total] = await prisma.$transaction([
    prisma.cashierShift.findMany({
      where,
      select: {
        id: true,
        cashierId: true,
        startTime: true,
        endTime: true,
        startingCash: true,
        endingCash: true,
        totalSales: true,
        cashSales: true,
        upiSales: true,
        refundTotal: true,
        suspendedCount: true,
        shiftClosed: true,
        closedBy: true,
        cashier: { select: { fullName: true } },
        closer: { select: { fullName: true } },
      },
      orderBy: { startTime: 'desc' },
      skip,
      take,
    }),
    prisma.cashierShift.count({ where }),
  ]);
  setPaginationHeaders(res, page, limit, total);
  res.json(shifts);
}

export async function getShift(req: AuthRequest, res: Response) {
  const shift = await prisma.cashierShift.findUnique({
    where: { id: req.params.id },
    include: {
      cashier: { select: { fullName: true } },
      sales: {
        where: { cancellationStatus: false },
        select: {
          id: true,
          invoiceNumber: true,
          grandTotal: true,
          createdAt: true,
          items: { select: { id: true, productId: true, quantity: true, totalAmount: true } },
          payments: { select: { id: true, amountPaid: true, paymentMethod: true, paymentDate: true } },
        },
      },
    },
  });
  if (!shift) return res.status(404).json({ message: 'Shift not found' });
  if (req.user?.role === 'cashier' && shift.cashierId !== req.user.id) {
    return res.status(403).json({ message: 'You can only view your own shift' });
  }
  res.json(shift);
}

export async function openShift(req: AuthRequest, res: Response) {
  const { startingCash } = req.body;

  const existing = await prisma.cashierShift.findFirst({
    where: { cashierId: req.user!.id, shiftClosed: false },
  });
  if (existing) return res.status(409).json({ message: 'You already have an open shift', shiftId: existing.id });

  const shift = await prisma.cashierShift.create({
    data: { cashierId: req.user!.id, startingCash: startingCash || 0 },
  });
  res.status(201).json(shift);
}

export async function closeShift(req: AuthRequest, res: Response) {
  const shift = await prisma.cashierShift.findUnique({
    where: { id: req.params.id },
    include: {
      sales: {
        where: { cancellationStatus: false },
        select: { payments: { select: { amountPaid: true, paymentMethod: true } } },
      },
    },
  });

  if (!shift) return res.status(404).json({ message: 'Shift not found' });
  if (shift.shiftClosed) return res.status(400).json({ message: 'Shift already closed' });
  if (shift.cashierId !== req.user!.id && req.user!.role !== 'admin') {
    return res.status(403).json({ message: 'Not your shift' });
  }

  let totalSales = 0, cashSales = 0, upiSales = 0;

  for (const sale of shift.sales) {
    const paid = sale.payments.reduce((s, p) => s + Number(p.amountPaid), 0);
    totalSales += paid;
    for (const p of sale.payments) {
      if (p.paymentMethod === 'cash') cashSales += Number(p.amountPaid);
      if (p.paymentMethod === 'upi') upiSales += Number(p.amountPaid);
    }
  }

  const { endingCash } = req.body;
  const suspendedCount = await prisma.suspendedBill.count({ where: { cashierId: shift.cashierId } });

  const updated = await prisma.cashierShift.update({
    where: { id: shift.id },
    data: {
      endTime: new Date(),
      endingCash,
      totalSales,
      cashSales,
      upiSales,
      suspendedCount,
      shiftClosed: true,
      closedBy: req.user!.id,
    },
  });

  res.json(updated);
}

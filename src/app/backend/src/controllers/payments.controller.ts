import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { AuthRequest } from '../middleware/auth';

export async function addPayment(req: AuthRequest, res: Response) {
  const { saleId, amountPaid, paymentMethod, notes } = req.body;
  if (!saleId || !amountPaid || !paymentMethod) return res.status(400).json({ message: 'saleId, amountPaid, paymentMethod required' });

  const sale = await prisma.sale.findUnique({ where: { id: saleId } });
  if (!sale) return res.status(404).json({ message: 'Sale not found' });

  const paid = await prisma.payment.aggregate({ where: { saleId }, _sum: { amountPaid: true } });
  const totalPaid = Number(paid._sum.amountPaid || 0) + Number(amountPaid);
  const newStatus = totalPaid >= Number(sale.grandTotal) ? 'paid' : 'partial';

  await prisma.$transaction([
    prisma.payment.create({ data: { saleId, amountPaid, paymentMethod, notes, createdBy: req.user!.id } }),
    prisma.sale.update({ where: { id: saleId }, data: { paymentStatus: newStatus } }),
  ]);

  if (sale.customerId) {
    const remaining = Number(sale.grandTotal) - totalPaid;
    const outstanding = remaining > 0 ? remaining : 0;
    await prisma.customer.update({ where: { id: sale.customerId }, data: { outstandingBalance: outstanding } });
  }

  res.status(201).json({ message: 'Payment recorded', totalPaid, status: newStatus });
}

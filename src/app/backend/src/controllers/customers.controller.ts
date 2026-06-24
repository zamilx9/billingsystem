import { Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import prisma from '../utils/prisma';
import { getPagination, setPaginationHeaders } from '../utils/pagination';

export async function getCustomers(req: Request, res: Response) {
  const { search, includeTotal } = req.query;
  const { page, limit, skip, take } = getPagination(req);
  const shouldCount = includeTotal !== 'false';
  const where: Prisma.CustomerWhereInput = {
    isActive: true,
    ...(search ? { OR: [{ customerName: { contains: String(search), mode: 'insensitive' } }, { phone: { contains: String(search) } }] } : {}),
  };

  const customers = await prisma.customer.findMany({
    where,
    select: {
      id: true,
      customerName: true,
      phone: true,
      address: true,
      creditLimit: true,
      outstandingBalance: true,
      isActive: true,
      createdAt: true,
    },
    orderBy: { customerName: 'asc' },
    skip,
    take,
  });
  const total = shouldCount ? await prisma.customer.count({ where }) : undefined;
  setPaginationHeaders(res, page, limit, total);
  res.json(customers);
}

export async function getCustomer(req: Request, res: Response) {
  const customer = await prisma.customer.findUnique({
    where: { id: req.params.id },
    include: {
      sales: {
        orderBy: { createdAt: 'desc' },
        take: 20,
        select: {
          id: true,
          invoiceNumber: true,
          grandTotal: true,
          paymentStatus: true,
          createdAt: true,
          items: {
            select: { id: true, productId: true, quantity: true, sellingPrice: true, totalAmount: true },
          },
          payments: {
            select: { id: true, amountPaid: true, paymentMethod: true, paymentDate: true },
          },
        },
      },
    },
  });
  if (!customer) return res.status(404).json({ message: 'Customer not found' });
  res.json(customer);
}

export async function createCustomer(req: Request, res: Response) {
  const { customerName, phone, address, creditLimit } = req.body;
  if (!customerName) return res.status(400).json({ message: 'customerName required' });

  const customer = await prisma.customer.create({ data: { customerName, phone, address, creditLimit } });
  res.status(201).json(customer);
}

export async function updateCustomer(req: Request, res: Response) {
  const { customerName, phone, address, creditLimit, outstandingBalance } = req.body;
  const customer = await prisma.customer.update({
    where: { id: req.params.id },
    data: { customerName, phone, address, creditLimit, outstandingBalance },
  });
  res.json(customer);
}

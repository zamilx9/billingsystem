import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { getPagination, setPaginationHeaders } from '../utils/pagination';

export async function getSuppliers(req: Request, res: Response) {
  const { page, limit, skip, take } = getPagination(req);
  const [suppliers, total] = await prisma.$transaction([
    prisma.supplier.findMany({
      select: {
        id: true,
        supplierName: true,
        contactPerson: true,
        phone: true,
        email: true,
        address: true,
        gstNumber: true,
        outstandingBalance: true,
        createdAt: true,
      },
      orderBy: { supplierName: 'asc' },
      skip,
      take,
    }),
    prisma.supplier.count(),
  ]);
  setPaginationHeaders(res, page, limit, total);
  res.json(suppliers);
}

export async function createSupplier(req: Request, res: Response) {
  const { supplierName, contactPerson, phone, email, address, gstNumber } = req.body;
  if (!supplierName) return res.status(400).json({ message: 'supplierName required' });
  const supplier = await prisma.supplier.create({ data: { supplierName, contactPerson, phone, email, address, gstNumber } });
  res.status(201).json(supplier);
}

export async function updateSupplier(req: Request, res: Response) {
  const { supplierName, contactPerson, phone, email, address, gstNumber, outstandingBalance } = req.body;
  const supplier = await prisma.supplier.update({
    where: { id: req.params.id },
    data: { supplierName, contactPerson, phone, email, address, gstNumber, outstandingBalance },
  });
  res.json(supplier);
}

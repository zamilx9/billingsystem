import { Request, Response } from 'express';
import prisma from '../utils/prisma';
import { getPagination, setPaginationHeaders } from '../utils/pagination';

export async function getCategories(req: Request, res: Response) {
  const { page, limit, skip, take } = getPagination(req);
  const [categories, total] = await prisma.$transaction([
    prisma.category.findMany({
      select: { id: true, name: true, description: true, createdAt: true },
      orderBy: { name: 'asc' },
      skip,
      take,
    }),
    prisma.category.count(),
  ]);
  setPaginationHeaders(res, page, limit, total);
  res.json(categories);
}

export async function createCategory(req: Request, res: Response) {
  const { name, description } = req.body;
  if (!name) return res.status(400).json({ message: 'Name required' });
  const category = await prisma.category.create({ data: { name, description } });
  res.status(201).json(category);
}

export async function updateCategory(req: Request, res: Response) {
  const { id } = req.params;
  const { name, description } = req.body;
  const category = await prisma.category.update({ where: { id }, data: { name, description } });
  res.json(category);
}

export async function deleteCategory(req: Request, res: Response) {
  const { id } = req.params;
  await prisma.category.delete({ where: { id } });
  res.json({ message: 'Category deleted' });
}

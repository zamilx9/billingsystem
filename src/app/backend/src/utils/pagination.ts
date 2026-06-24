import { Request, Response } from 'express';

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;

export function getPagination(req: Request) {
  const pageValue = Number.parseInt(String(req.query.page || '1'), 10);
  const limitValue = Number.parseInt(String(req.query.limit || DEFAULT_LIMIT), 10);

  const page = Number.isFinite(pageValue) && pageValue > 0 ? pageValue : 1;
  const limit = Number.isFinite(limitValue) && limitValue > 0 ? Math.min(limitValue, MAX_LIMIT) : DEFAULT_LIMIT;
  const skip = (page - 1) * limit;

  return { page, limit, skip, take: limit };
}

export function setPaginationHeaders(res: Response, page: number, limit: number, total?: number) {
  res.setHeader('X-Page', String(page));
  res.setHeader('X-Limit', String(limit));
  if (total !== undefined) {
    res.setHeader('X-Total-Count', String(total));
  }
}

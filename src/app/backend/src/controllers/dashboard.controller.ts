import { Request, Response } from 'express';
import prisma from '../utils/prisma';

export async function getDashboard(_req: Request, res: Response) {
  const today = new Date();
  const start = new Date(today.setHours(0, 0, 0, 0));
  const end = new Date(today.setHours(23, 59, 59, 999));

  const [todaySales, totalProducts, lowStockProducts, pendingAlerts, cashiers] = await prisma.$transaction([
    prisma.sale.findMany({
      where: { createdAt: { gte: start, lte: end }, cancellationStatus: false },
      select: {
        id: true,
        cashierId: true,
        grandTotal: true,
        cashier: { select: { fullName: true } },
        payments: { select: { amountPaid: true, paymentMethod: true } },
      },
    }),
    prisma.product.count({ where: { isActive: true } }),
    prisma.$queryRaw<{ count: bigint }[]>`
      SELECT COUNT(*)::bigint AS count
      FROM products
      WHERE is_active = true AND current_stock <= reorder_level
    `,
    prisma.stockAlert.count({ where: { resolved: false } }),
    prisma.user.findMany({ where: { role: 'cashier', isActive: true }, select: { id: true, fullName: true } }),
  ]);

  const todayRevenue = todaySales.reduce((s, x) => s + Number(x.grandTotal), 0);
  const cashRevenue = todaySales.flatMap((s) => s.payments).filter((p) => p.paymentMethod === 'cash').reduce((s, p) => s + Number(p.amountPaid), 0);
  const upiRevenue = todaySales.flatMap((s) => s.payments).filter((p) => p.paymentMethod === 'upi').reduce((s, p) => s + Number(p.amountPaid), 0);

  const cashierStats = cashiers.map((c) => {
    const sales = todaySales.filter((s) => s.cashierId === c.id);
    return {
      name: c.fullName,
      invoiceCount: sales.length,
      total: sales.reduce((s, x) => s + Number(x.grandTotal), 0),
    };
  });

  const lowStockList = await prisma.$queryRaw<
    { productName: string; currentStock: unknown; reorderLevel: unknown; unitType: string; imageUrl: string | null }[]
  >`
    SELECT
      product_name AS "productName",
      current_stock AS "currentStock",
      reorder_level AS "reorderLevel",
      unit_type AS "unitType",
      image_url AS "imageUrl"
    FROM products
    WHERE is_active = true AND current_stock <= reorder_level
    ORDER BY current_stock ASC, product_name ASC
    LIMIT 10
  `;

  res.json({
    today: { revenue: todayRevenue, invoiceCount: todaySales.length, cashRevenue, upiRevenue },
    inventory: { totalProducts, lowStockProducts: Number((lowStockProducts as { count: bigint }[])[0]?.count || 0), pendingAlerts },
    cashierStats,
    lowStock: lowStockList,
  });
}

"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDashboard = getDashboard;
const prisma_1 = __importDefault(require("../utils/prisma"));
async function getDashboard(_req, res) {
    const today = new Date();
    const start = new Date(today.setHours(0, 0, 0, 0));
    const end = new Date(today.setHours(23, 59, 59, 999));
    const [todaySales, totalProducts, lowStockProducts, pendingAlerts, cashiers] = await prisma_1.default.$transaction([
        prisma_1.default.sale.findMany({
            where: { createdAt: { gte: start, lte: end }, cancellationStatus: false },
            select: {
                id: true,
                cashierId: true,
                grandTotal: true,
                cashier: { select: { fullName: true } },
                payments: { select: { amountPaid: true, paymentMethod: true } },
            },
        }),
        prisma_1.default.product.count({ where: { isActive: true } }),
        prisma_1.default.$queryRaw `
      SELECT COUNT(*)::bigint AS count
      FROM products
      WHERE is_active = true AND current_stock <= reorder_level
    `,
        prisma_1.default.stockAlert.count({ where: { resolved: false } }),
        prisma_1.default.user.findMany({ where: { role: 'cashier', isActive: true }, select: { id: true, fullName: true } }),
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
    const lowStockList = await prisma_1.default.product.findMany({
        where: { isActive: true },
        select: { productName: true, currentStock: true, reorderLevel: true, unitType: true, imageUrl: true },
    }).then((products) => products.filter((p) => Number(p.currentStock) <= Number(p.reorderLevel)));
    res.json({
        today: { revenue: todayRevenue, invoiceCount: todaySales.length, cashRevenue, upiRevenue },
        inventory: { totalProducts, lowStockProducts: Number(lowStockProducts[0]?.count || 0), pendingAlerts },
        cashierStats,
        lowStock: lowStockList.slice(0, 10),
    });
}
//# sourceMappingURL=dashboard.controller.js.map
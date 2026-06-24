"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.dailySalesReport = dailySalesReport;
exports.monthlySalesReport = monthlySalesReport;
exports.profitReport = profitReport;
exports.inventoryReport = inventoryReport;
exports.cashierReport = cashierReport;
exports.expiryReport = expiryReport;
exports.zReport = zReport;
const client_1 = require("@prisma/client");
const prisma_1 = __importDefault(require("../utils/prisma"));
const pagination_1 = require("../utils/pagination");
async function dailySalesReport(req, res) {
    try {
        const { date } = req.query;
        let start, end;
        if (date) {
            // Parse date string as UTC (format: "YYYY-MM-DD")
            const [year, month, day] = String(date).split('-').map(Number);
            start = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
            end = new Date(Date.UTC(year, month - 1, day, 23, 59, 59, 999));
        }
        else {
            // Use today's date in UTC
            const now = new Date();
            start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0));
            end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 23, 59, 59, 999));
        }
        const { page, limit, skip, take } = (0, pagination_1.getPagination)(req);
        const where = { createdAt: { gte: start, lte: end }, cancellationStatus: false };
        const [summarySales, sales] = await prisma_1.default.$transaction([
            prisma_1.default.sale.findMany({
                where,
                select: { grandTotal: true, payments: { select: { amountPaid: true, paymentMethod: true } } },
            }),
            prisma_1.default.sale.findMany({
                where,
                select: {
                    id: true,
                    invoiceNumber: true,
                    subtotal: true,
                    discountValue: true,
                    totalGst: true,
                    grandTotal: true,
                    paymentMethod: true,
                    paymentStatus: true,
                    createdAt: true,
                    cashier: { select: { id: true, fullName: true } },
                    customer: { select: { id: true, customerName: true, phone: true } },
                    items: {
                        select: {
                            id: true,
                            productId: true,
                            quantity: true,
                            unitPrice: true,
                            sellingPrice: true,
                            gstAmount: true,
                            totalAmount: true,
                            product: {
                                select: {
                                    productName: true,
                                    sku: true,
                                    barcode: true,
                                    unitType: true,
                                    currentStock: true,
                                    category: { select: { name: true } },
                                },
                            },
                        },
                    },
                    payments: { select: { id: true, amountPaid: true, paymentMethod: true, paymentDate: true } },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take,
            }),
        ]);
        const total = summarySales.reduce((s, x) => s + Number(x.grandTotal), 0);
        const cashTotal = summarySales.flatMap((s) => s.payments).filter((p) => p.paymentMethod === 'cash').reduce((s, p) => s + Number(p.amountPaid), 0);
        const upiTotal = summarySales.flatMap((s) => s.payments).filter((p) => p.paymentMethod === 'upi').reduce((s, p) => s + Number(p.amountPaid), 0);
        res.json({ date: start, total, cashTotal, upiTotal, invoiceCount: summarySales.length, sales, page, limit });
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to fetch daily sales report', error: err.message });
    }
}
async function monthlySalesReport(req, res) {
    try {
        const { year, month } = req.query;
        const y = parseInt(String(year || new Date().getUTCFullYear()));
        const m = parseInt(String(month || new Date().getUTCMonth() + 1));
        // Use UTC for consistent date range
        const start = new Date(Date.UTC(y, m - 1, 1, 0, 0, 0, 0));
        const end = new Date(Date.UTC(y, m, 0, 23, 59, 59, 999));
        const { page, limit, skip, take } = (0, pagination_1.getPagination)(req);
        const where = { createdAt: { gte: start, lte: end }, cancellationStatus: false };
        const [summarySales, sales] = await prisma_1.default.$transaction([
            prisma_1.default.sale.findMany({ where, select: { grandTotal: true } }),
            prisma_1.default.sale.findMany({
                where,
                select: {
                    id: true,
                    invoiceNumber: true,
                    subtotal: true,
                    discountValue: true,
                    totalGst: true,
                    grandTotal: true,
                    paymentMethod: true,
                    paymentStatus: true,
                    createdAt: true,
                    cashier: { select: { id: true, fullName: true } },
                    customer: { select: { id: true, customerName: true, phone: true } },
                    items: {
                        select: {
                            id: true,
                            productId: true,
                            quantity: true,
                            unitPrice: true,
                            sellingPrice: true,
                            gstAmount: true,
                            totalAmount: true,
                            product: {
                                select: {
                                    productName: true,
                                    sku: true,
                                    barcode: true,
                                    unitType: true,
                                    currentStock: true,
                                    category: { select: { name: true } },
                                },
                            },
                        },
                    },
                    payments: { select: { id: true, amountPaid: true, paymentMethod: true, paymentDate: true } },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take,
            }),
        ]);
        const total = summarySales.reduce((s, x) => s + Number(x.grandTotal), 0);
        res.json({ year: y, month: m, total, invoiceCount: summarySales.length, sales, page, limit });
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to fetch monthly sales report', error: err.message });
    }
}
async function profitReport(req, res) {
    try {
        const { from, to } = req.query;
        const where = { cancellationStatus: false };
        if (from || to) {
            where.createdAt = {};
            if (from) {
                // Parse from date at start of day (UTC)
                const fromDate = new Date(String(from));
                where.createdAt.gte = new Date(Date.UTC(fromDate.getUTCFullYear(), fromDate.getUTCMonth(), fromDate.getUTCDate(), 0, 0, 0, 0));
            }
            if (to) {
                // Parse to date at end of day (UTC)
                const toDate = new Date(String(to));
                where.createdAt.lte = new Date(Date.UTC(toDate.getUTCFullYear(), toDate.getUTCMonth(), toDate.getUTCDate(), 23, 59, 59, 999));
            }
        }
        const { page, limit, skip, take } = (0, pagination_1.getPagination)(req);
        const items = await prisma_1.default.saleItem.findMany({
            where: { sale: where },
            select: {
                id: true,
                quantity: true,
                unitPrice: true,
                purchasePrice: true,
                sellingPrice: true,
                profitAmount: true,
                totalAmount: true,
                gstAmount: true,
                product: {
                    select: {
                        productName: true,
                        sku: true,
                        unitType: true,
                        currentStock: true,
                        retailPrice: true,
                        purchasePrice: true,
                        category: { select: { name: true } },
                    },
                },
            },
            skip,
            take,
        });
        const totalProfit = items.reduce((s, i) => s + Number(i.profitAmount), 0);
        const byProduct = items.reduce((acc, i) => {
            const name = i.product.productName;
            if (!acc[name]) {
                acc[name] = {
                    sku: i.product.sku,
                    category: i.product.category?.name || 'Uncategorized',
                    quantity: 0,
                    profit: 0,
                    totalSales: 0,
                    totalCost: 0,
                    currentStock: i.product.currentStock,
                };
            }
            acc[name].profit += Number(i.profitAmount);
            acc[name].quantity += Number(i.quantity);
            acc[name].totalSales += Number(i.totalAmount);
            acc[name].totalCost += Number(i.quantity) * Number(i.purchasePrice);
            return acc;
        }, {});
        res.json({ totalProfit, itemCount: items.length, byProduct, items, page, limit });
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to fetch profit report', error: err.message });
    }
}
async function inventoryReport(req, res) {
    try {
        const { page, limit, skip, take } = (0, pagination_1.getPagination)(req);
        const products = await prisma_1.default.product.findMany({
            where: { isActive: true },
            select: {
                id: true,
                productName: true,
                sku: true,
                barcode: true,
                unitType: true,
                currentStock: true,
                reorderLevel: true,
                retailPrice: true,
                purchasePrice: true,
                wholesalePrice: true,
                expiryDate: true,
                imageUrl: true,
                gstPercentage: true,
                category: { select: { id: true, name: true } },
                _count: {
                    select: { saleItems: true },
                },
            },
            orderBy: { productName: 'asc' },
            skip,
            take,
        });
        const productsWithValue = products.map((p) => ({
            ...p,
            stockValue: Number(p.currentStock) * Number(p.purchasePrice),
            status: Number(p.currentStock) <= Number(p.reorderLevel) ? 'Low Stock' : 'OK',
        }));
        const lowStock = productsWithValue.filter((p) => p.status === 'Low Stock');
        const totalValue = productsWithValue.reduce((sum, p) => sum + p.stockValue, 0);
        res.json({ total: products.length, lowStockCount: lowStock.length, totalStockValue: totalValue, products: productsWithValue, page, limit });
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to fetch inventory report', error: err.message });
    }
}
async function cashierReport(req, res) {
    try {
        const { from, to } = req.query;
        let dateFilter = client_1.Prisma.empty;
        if (from || to) {
            let fromDate = null;
            let toDate = null;
            if (from) {
                const fd = new Date(String(from));
                fromDate = new Date(Date.UTC(fd.getUTCFullYear(), fd.getUTCMonth(), fd.getUTCDate(), 0, 0, 0, 0));
            }
            if (to) {
                const td = new Date(String(to));
                toDate = new Date(Date.UTC(td.getUTCFullYear(), td.getUTCMonth(), td.getUTCDate(), 23, 59, 59, 999));
            }
            if (fromDate || toDate) {
                dateFilter = client_1.Prisma.sql `AND s.created_at BETWEEN ${fromDate || new Date(0)} AND ${toDate || new Date()}`;
            }
        }
        const report = await prisma_1.default.$queryRaw `
      SELECT
        u.id,
        u.full_name AS cashier,
        COUNT(s.id)::int AS "invoiceCount",
        COALESCE(SUM(s.grand_total), 0) AS total,
        COALESCE(SUM(CASE WHEN s.payment_method = 'cash' THEN s.grand_total ELSE 0 END), 0) AS "cashTotal",
        COALESCE(SUM(CASE WHEN s.payment_method = 'upi' THEN s.grand_total ELSE 0 END), 0) AS "upiTotal",
        COUNT(CASE WHEN s.payment_status = 'paid' THEN 1 END)::int AS "paidCount",
        COUNT(CASE WHEN s.payment_status = 'partial' THEN 1 END)::int AS "partialCount",
        COUNT(CASE WHEN s.payment_status = 'unpaid' THEN 1 END)::int AS "unpaidCount"
      FROM users u
      LEFT JOIN sales s
        ON s.cashier_id = u.id
        AND s.cancellation_status = false
        ${dateFilter}
      WHERE u.role = 'cashier'
      GROUP BY u.id, u.full_name
      ORDER BY u.full_name ASC
    `;
        res.json(report);
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to fetch cashier report', error: err.message });
    }
}
async function expiryReport(req, res) {
    try {
        const days = parseInt(String(req.query.days || '30'));
        const threshold = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
        const { page, limit, skip, take } = (0, pagination_1.getPagination)(req);
        const products = await prisma_1.default.product.findMany({
            where: { isActive: true, expiryDate: { lte: threshold } },
            select: {
                id: true,
                productName: true,
                sku: true,
                barcode: true,
                unitType: true,
                currentStock: true,
                expiryDate: true,
                imageUrl: true,
                category: { select: { name: true } },
            },
            orderBy: { expiryDate: 'asc' },
            skip,
            take,
        });
        res.json({ daysThreshold: days, count: products.length, products, page, limit });
    }
    catch (err) {
        res.status(500).json({ message: 'Failed to fetch expiry report', error: err.message });
    }
}
async function zReport(req, res) {
    const shift = await prisma_1.default.cashierShift.findUnique({
        where: { id: req.params.shiftId },
        include: {
            cashier: { select: { fullName: true } },
            sales: {
                where: { cancellationStatus: false },
                select: {
                    id: true,
                    grandTotal: true,
                    payments: { select: { amountPaid: true, paymentMethod: true } },
                    items: { select: { quantity: true, totalAmount: true } },
                },
            },
        },
    });
    if (!shift)
        return res.status(404).json({ message: 'Shift not found' });
    const refundCount = await prisma_1.default.sale.count({ where: { shiftId: shift.id, cancellationStatus: true } });
    const suspendedCount = await prisma_1.default.suspendedBill.count({ where: { cashierId: shift.cashierId } });
    res.json({
        shift: {
            id: shift.id,
            cashier: shift.cashier.fullName,
            startTime: shift.startTime,
            endTime: shift.endTime,
            startingCash: shift.startingCash,
            endingCash: shift.endingCash,
        },
        summary: {
            totalSales: shift.totalSales,
            cashSales: shift.cashSales,
            upiSales: shift.upiSales,
            invoiceCount: shift.sales.length,
            refundCount,
            suspendedCount,
        },
    });
}
//# sourceMappingURL=reports.controller.js.map
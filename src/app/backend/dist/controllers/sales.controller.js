"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSales = getSales;
exports.getSale = getSale;
exports.createSale = createSale;
exports.cancelSale = cancelSale;
const prisma_1 = __importDefault(require("../utils/prisma"));
const invoice_1 = require("../utils/invoice");
const pagination_1 = require("../utils/pagination");
async function getSales(req, res) {
    const { from, to, cashierId, status } = req.query;
    const { page, limit, skip, take } = (0, pagination_1.getPagination)(req);
    const where = {};
    if (from || to) {
        where.createdAt = {};
        if (from) {
            const fromDate = new Date(String(from));
            where.createdAt.gte = new Date(Date.UTC(fromDate.getUTCFullYear(), fromDate.getUTCMonth(), fromDate.getUTCDate(), 0, 0, 0, 0));
        }
        if (to) {
            const toDate = new Date(String(to));
            where.createdAt.lte = new Date(Date.UTC(toDate.getUTCFullYear(), toDate.getUTCMonth(), toDate.getUTCDate(), 23, 59, 59, 999));
        }
    }
    if (req.user?.role === 'admin' && cashierId)
        where.cashierId = String(cashierId);
    if (req.user?.role === 'cashier')
        where.cashierId = req.user.id;
    if (status)
        where.paymentStatus = String(status);
    const [sales, total] = await prisma_1.default.$transaction([
        prisma_1.default.sale.findMany({
            where,
            select: {
                id: true,
                invoiceNumber: true,
                customerId: true,
                cashierId: true,
                shiftId: true,
                subtotal: true,
                discountType: true,
                discountValue: true,
                totalGst: true,
                grandTotal: true,
                paymentMethod: true,
                paymentStatus: true,
                cancellationStatus: true,
                cancelledAt: true,
                createdAt: true,
                cashier: { select: { fullName: true } },
                customer: { select: { customerName: true, phone: true } },
                items: {
                    select: {
                        id: true,
                        productId: true,
                        quantity: true,
                        unitPrice: true,
                        sellingPrice: true,
                        gstAmount: true,
                        totalAmount: true,
                        product: { select: { productName: true } },
                    },
                },
                payments: { select: { id: true, amountPaid: true, paymentMethod: true, paymentDate: true } },
            },
            orderBy: { createdAt: 'desc' },
            skip,
            take,
        }),
        prisma_1.default.sale.count({ where }),
    ]);
    res.json({ sales, total, page, limit });
}
async function getSale(req, res) {
    const sale = await prisma_1.default.sale.findUnique({
        where: { id: req.params.id },
        include: {
            cashier: { select: { fullName: true, phone: true } },
            customer: { select: { id: true, customerName: true, phone: true, address: true, outstandingBalance: true } },
            items: { include: { product: { select: { productName: true, unitType: true, barcode: true } } } },
            payments: { select: { id: true, amountPaid: true, paymentMethod: true, notes: true, paymentDate: true } },
        },
    });
    if (!sale)
        return res.status(404).json({ message: 'Sale not found' });
    if (req.user?.role === 'cashier' && sale.cashierId !== req.user.id) {
        return res.status(403).json({ message: 'You can only view your own sales' });
    }
    res.json(sale);
}
async function createSale(req, res) {
    const { customerId, shiftId, items, discountType, discountValue, paymentMethod, paymentStatus, amountPaid, } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ message: 'At least one item required' });
    }
    const invoiceNumber = await (0, invoice_1.generateInvoiceNumber)();
    const sale = await prisma_1.default.$transaction(async (tx) => {
        let subtotal = 0;
        let totalGst = 0;
        const saleItemsData = [];
        for (const item of items) {
            // Row-level lock via raw query for concurrent safety
            const [product] = await tx.$queryRaw `
        SELECT
          id,
          product_name,
          retail_price,
          purchase_price,
          gst_percentage,
          current_stock,
          reorder_level
        FROM products
        WHERE id = ${item.productId}::uuid
        FOR UPDATE
      `;
            if (!product)
                throw new Error(`Product ${item.productId} not found`);
            if (Number(product.current_stock) < Number(item.quantity)) {
                throw new Error(`Insufficient stock for ${product.product_name}`);
            }
            const sellingPrice = Number(item.sellingPrice || product.retail_price);
            const purchasePrice = Number(product.purchase_price);
            const gstRate = Number(product.gst_percentage) / 100;
            const itemTotal = sellingPrice * Number(item.quantity);
            const gstAmount = itemTotal * gstRate;
            const profitAmount = (sellingPrice - purchasePrice) * Number(item.quantity);
            subtotal += itemTotal;
            totalGst += gstAmount;
            saleItemsData.push({
                productId: item.productId,
                quantity: item.quantity,
                unitPrice: sellingPrice,
                purchasePrice,
                sellingPrice,
                profitAmount,
                gstAmount,
                cgst: gstAmount / 2,
                sgst: gstAmount / 2,
                totalAmount: itemTotal + gstAmount,
            });
            const newStock = Number(product.current_stock) - Number(item.quantity);
            await tx.product.update({ where: { id: item.productId }, data: { currentStock: newStock } });
            await tx.inventoryLog.create({
                data: {
                    productId: item.productId,
                    actionType: 'sale',
                    quantityChanged: -Number(item.quantity),
                    previousStock: product.current_stock,
                    newStock,
                    performedBy: req.user.id,
                },
            });
            // Low-stock check
            if (newStock <= Number(product.reorder_level)) {
                await tx.stockAlert.create({
                    data: { productId: item.productId, alertType: 'low_stock', thresholdValue: product.reorder_level },
                });
            }
        }
        const dv = Number(discountValue || 0);
        const discountAmount = discountType === 'percentage' ? (subtotal * dv) / 100 : dv;
        const grandTotal = subtotal + totalGst - discountAmount;
        const s = await tx.sale.create({
            data: {
                invoiceNumber,
                customerId,
                cashierId: req.user.id,
                shiftId,
                subtotal,
                discountType,
                discountValue: dv,
                totalGst,
                grandTotal,
                paymentMethod,
                paymentStatus: paymentStatus || 'paid',
                items: { create: saleItemsData },
            },
            include: {
                items: { include: { product: { select: { productName: true, unitType: true } } } },
                cashier: { select: { fullName: true } },
                customer: { select: { id: true, customerName: true, phone: true, address: true } },
            },
        });
        if (amountPaid) {
            await tx.payment.create({
                data: { saleId: s.id, amountPaid, paymentMethod, createdBy: req.user.id },
            });
        }
        // Update customer outstanding balance for partial/udhaar
        if (customerId && paymentStatus === 'partial' && amountPaid) {
            const remaining = grandTotal - Number(amountPaid);
            await tx.customer.update({
                where: { id: customerId },
                data: { outstandingBalance: { increment: remaining } },
            });
        }
        return s;
    });
    res.status(201).json(sale);
}
async function cancelSale(req, res) {
    const { cancellationReason } = req.body;
    const sale = await prisma_1.default.sale.findUnique({
        where: { id: req.params.id },
        include: { items: true },
    });
    if (!sale)
        return res.status(404).json({ message: 'Sale not found' });
    if (sale.cancellationStatus)
        return res.status(400).json({ message: 'Invoice already cancelled' });
    const daysSince = (Date.now() - sale.createdAt.getTime()) / (1000 * 60 * 60 * 24);
    if (daysSince > 7)
        return res.status(400).json({ message: 'Cancellation allowed within 7 days only' });
    await prisma_1.default.$transaction(async (tx) => {
        await tx.sale.update({
            where: { id: sale.id },
            data: {
                cancellationStatus: true,
                cancelledBy: req.user.id,
                cancellationReason,
                cancelledAt: new Date(),
            },
        });
        for (const item of sale.items) {
            const product = await tx.product.findUnique({ where: { id: item.productId } });
            if (!product)
                continue;
            const newStock = Number(product.currentStock) + Number(item.quantity);
            await tx.product.update({ where: { id: item.productId }, data: { currentStock: newStock } });
            await tx.inventoryLog.create({
                data: {
                    productId: item.productId,
                    actionType: 'invoice_cancel',
                    quantityChanged: Number(item.quantity),
                    previousStock: product.currentStock,
                    newStock,
                    remarks: `Cancelled invoice ${sale.invoiceNumber}`,
                    performedBy: req.user.id,
                },
            });
        }
        if (sale.customerId && sale.paymentStatus === 'partial') {
            const paidAmount = await tx.payment.aggregate({ where: { saleId: sale.id }, _sum: { amountPaid: true } });
            const outstanding = Number(sale.grandTotal) - Number(paidAmount._sum.amountPaid || 0);
            if (outstanding > 0) {
                await tx.customer.update({ where: { id: sale.customerId }, data: { outstandingBalance: { decrement: outstanding } } });
            }
        }
    });
    res.json({ message: 'Invoice cancelled and stock restored' });
}
//# sourceMappingURL=sales.controller.js.map
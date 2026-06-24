"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getInventoryLogs = getInventoryLogs;
exports.manualAdjustment = manualAdjustment;
const prisma_1 = __importDefault(require("../utils/prisma"));
const pagination_1 = require("../utils/pagination");
async function getInventoryLogs(req, res) {
    const { productId, includeTotal } = req.query;
    const { page, limit, skip, take } = (0, pagination_1.getPagination)(req);
    const shouldCount = includeTotal !== 'false';
    const where = productId ? { productId: String(productId) } : {};
    const logs = await prisma_1.default.inventoryLog.findMany({
        where,
        select: {
            id: true,
            productId: true,
            actionType: true,
            quantityChanged: true,
            previousStock: true,
            newStock: true,
            remarks: true,
            performedBy: true,
            createdAt: true,
            product: { select: { productName: true, expiryDate: true } },
            performer: { select: { fullName: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take,
    });
    const total = shouldCount ? await prisma_1.default.inventoryLog.count({ where }) : undefined;
    res.json({ logs, total, page, limit });
}
async function manualAdjustment(req, res) {
    const { productId, quantityChanged, remarks } = req.body;
    if (!productId || quantityChanged === undefined)
        return res.status(400).json({ message: 'productId and quantityChanged required' });
    const product = await prisma_1.default.product.findUnique({ where: { id: productId } });
    if (!product)
        return res.status(404).json({ message: 'Product not found' });
    const newStock = Number(product.currentStock) + Number(quantityChanged);
    if (newStock < 0)
        return res.status(400).json({ message: 'Stock cannot go below zero' });
    await prisma_1.default.$transaction([
        prisma_1.default.product.update({ where: { id: productId }, data: { currentStock: newStock } }),
        prisma_1.default.inventoryLog.create({
            data: {
                productId,
                actionType: 'manual_adjustment',
                quantityChanged,
                previousStock: product.currentStock,
                newStock,
                remarks,
                performedBy: req.user.id,
            },
        }),
    ]);
    // Check for low-stock alert
    if (newStock <= Number(product.reorderLevel)) {
        await prisma_1.default.stockAlert.create({ data: { productId, alertType: 'low_stock', thresholdValue: product.reorderLevel, resolved: false } });
    }
    res.json({ message: 'Stock adjusted', newStock });
}
//# sourceMappingURL=inventory.controller.js.map
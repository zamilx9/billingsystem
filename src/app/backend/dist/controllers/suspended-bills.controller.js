"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSuspendedBills = getSuspendedBills;
exports.suspendBill = suspendBill;
exports.resumeBill = resumeBill;
const prisma_1 = __importDefault(require("../utils/prisma"));
const pagination_1 = require("../utils/pagination");
async function getSuspendedBills(req, res) {
    const { page, limit, skip, take } = (0, pagination_1.getPagination)(req);
    // Auto-delete expired bills
    await prisma_1.default.suspendedBill.deleteMany({ where: { expiresAt: { lt: new Date() } } });
    const where = { cashierId: req.user.id };
    const [bills, total] = await prisma_1.default.$transaction([
        prisma_1.default.suspendedBill.findMany({
            where,
            select: {
                id: true,
                cashierId: true,
                customerId: true,
                cartData: true,
                subtotal: true,
                expiresAt: true,
                createdAt: true,
                customer: { select: { customerName: true, phone: true } },
            },
            orderBy: { createdAt: 'desc' },
            skip,
            take,
        }),
        prisma_1.default.suspendedBill.count({ where }),
    ]);
    (0, pagination_1.setPaginationHeaders)(res, page, limit, total);
    res.json(bills);
}
async function suspendBill(req, res) {
    const { customerId, cartData, subtotal } = req.body;
    if (!cartData)
        return res.status(400).json({ message: 'cartData required' });
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const bill = await prisma_1.default.suspendedBill.create({
        data: { cashierId: req.user.id, customerId, cartData, subtotal, expiresAt },
    });
    res.status(201).json(bill);
}
async function resumeBill(req, res) {
    const bill = await prisma_1.default.suspendedBill.findUnique({ where: { id: req.params.id } });
    if (!bill)
        return res.status(404).json({ message: 'Suspended bill not found' });
    if (bill.expiresAt < new Date())
        return res.status(400).json({ message: 'Bill has expired' });
    await prisma_1.default.suspendedBill.delete({ where: { id: req.params.id } });
    res.json({ message: 'Bill resumed', cartData: bill.cartData, customerId: bill.customerId });
}
//# sourceMappingURL=suspended-bills.controller.js.map
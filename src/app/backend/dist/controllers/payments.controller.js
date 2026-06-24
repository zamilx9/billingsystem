"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.addPayment = addPayment;
const prisma_1 = __importDefault(require("../utils/prisma"));
async function addPayment(req, res) {
    const { saleId, amountPaid, paymentMethod, notes } = req.body;
    if (!saleId || !amountPaid || !paymentMethod)
        return res.status(400).json({ message: 'saleId, amountPaid, paymentMethod required' });
    const sale = await prisma_1.default.sale.findUnique({ where: { id: saleId } });
    if (!sale)
        return res.status(404).json({ message: 'Sale not found' });
    const paid = await prisma_1.default.payment.aggregate({ where: { saleId }, _sum: { amountPaid: true } });
    const totalPaid = Number(paid._sum.amountPaid || 0) + Number(amountPaid);
    const newStatus = totalPaid >= Number(sale.grandTotal) ? 'paid' : 'partial';
    await prisma_1.default.$transaction([
        prisma_1.default.payment.create({ data: { saleId, amountPaid, paymentMethod, notes, createdBy: req.user.id } }),
        prisma_1.default.sale.update({ where: { id: saleId }, data: { paymentStatus: newStatus } }),
    ]);
    if (sale.customerId) {
        const remaining = Number(sale.grandTotal) - totalPaid;
        const outstanding = remaining > 0 ? remaining : 0;
        await prisma_1.default.customer.update({ where: { id: sale.customerId }, data: { outstandingBalance: outstanding } });
    }
    res.status(201).json({ message: 'Payment recorded', totalPaid, status: newStatus });
}
//# sourceMappingURL=payments.controller.js.map
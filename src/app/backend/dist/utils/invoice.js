"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateInvoiceNumber = generateInvoiceNumber;
const prisma_1 = __importDefault(require("./prisma"));
async function generateInvoiceNumber() {
    const today = new Date();
    const datePart = today.toISOString().slice(0, 10).replace(/-/g, '');
    const lastInvoice = await prisma_1.default.sale.findFirst({
        where: { invoiceNumber: { startsWith: `INV-${datePart}` } },
        orderBy: { invoiceNumber: 'desc' },
    });
    let seq = 1;
    if (lastInvoice) {
        const parts = lastInvoice.invoiceNumber.split('-');
        seq = parseInt(parts[parts.length - 1]) + 1;
    }
    return `INV-${datePart}-${String(seq).padStart(4, '0')}`;
}
//# sourceMappingURL=invoice.js.map
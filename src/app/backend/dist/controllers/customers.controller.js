"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCustomers = getCustomers;
exports.getCustomer = getCustomer;
exports.createCustomer = createCustomer;
exports.updateCustomer = updateCustomer;
const prisma_1 = __importDefault(require("../utils/prisma"));
const pagination_1 = require("../utils/pagination");
async function getCustomers(req, res) {
    const { search, includeTotal } = req.query;
    const { page, limit, skip, take } = (0, pagination_1.getPagination)(req);
    const shouldCount = includeTotal !== 'false';
    const where = {
        isActive: true,
        ...(search ? { OR: [{ customerName: { contains: String(search), mode: 'insensitive' } }, { phone: { contains: String(search) } }] } : {}),
    };
    const customers = await prisma_1.default.customer.findMany({
        where,
        select: {
            id: true,
            customerName: true,
            phone: true,
            address: true,
            creditLimit: true,
            outstandingBalance: true,
            isActive: true,
            createdAt: true,
        },
        orderBy: { customerName: 'asc' },
        skip,
        take,
    });
    const total = shouldCount ? await prisma_1.default.customer.count({ where }) : undefined;
    (0, pagination_1.setPaginationHeaders)(res, page, limit, total);
    res.json(customers);
}
async function getCustomer(req, res) {
    const customer = await prisma_1.default.customer.findUnique({
        where: { id: req.params.id },
        include: {
            sales: {
                orderBy: { createdAt: 'desc' },
                take: 20,
                select: {
                    id: true,
                    invoiceNumber: true,
                    grandTotal: true,
                    paymentStatus: true,
                    createdAt: true,
                    items: {
                        select: { id: true, productId: true, quantity: true, sellingPrice: true, totalAmount: true },
                    },
                    payments: {
                        select: { id: true, amountPaid: true, paymentMethod: true, paymentDate: true },
                    },
                },
            },
        },
    });
    if (!customer)
        return res.status(404).json({ message: 'Customer not found' });
    res.json(customer);
}
async function createCustomer(req, res) {
    const { customerName, phone, address, creditLimit } = req.body;
    if (!customerName)
        return res.status(400).json({ message: 'customerName required' });
    const customer = await prisma_1.default.customer.create({ data: { customerName, phone, address, creditLimit } });
    res.status(201).json(customer);
}
async function updateCustomer(req, res) {
    const { customerName, phone, address, creditLimit, outstandingBalance } = req.body;
    const customer = await prisma_1.default.customer.update({
        where: { id: req.params.id },
        data: { customerName, phone, address, creditLimit, outstandingBalance },
    });
    res.json(customer);
}
//# sourceMappingURL=customers.controller.js.map
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSuppliers = getSuppliers;
exports.createSupplier = createSupplier;
exports.updateSupplier = updateSupplier;
const prisma_1 = __importDefault(require("../utils/prisma"));
const pagination_1 = require("../utils/pagination");
async function getSuppliers(req, res) {
    const { page, limit, skip, take } = (0, pagination_1.getPagination)(req);
    const [suppliers, total] = await prisma_1.default.$transaction([
        prisma_1.default.supplier.findMany({
            select: {
                id: true,
                supplierName: true,
                contactPerson: true,
                phone: true,
                email: true,
                address: true,
                gstNumber: true,
                outstandingBalance: true,
                createdAt: true,
            },
            orderBy: { supplierName: 'asc' },
            skip,
            take,
        }),
        prisma_1.default.supplier.count(),
    ]);
    (0, pagination_1.setPaginationHeaders)(res, page, limit, total);
    res.json(suppliers);
}
async function createSupplier(req, res) {
    const { supplierName, contactPerson, phone, email, address, gstNumber } = req.body;
    if (!supplierName)
        return res.status(400).json({ message: 'supplierName required' });
    const supplier = await prisma_1.default.supplier.create({ data: { supplierName, contactPerson, phone, email, address, gstNumber } });
    res.status(201).json(supplier);
}
async function updateSupplier(req, res) {
    const { supplierName, contactPerson, phone, email, address, gstNumber, outstandingBalance } = req.body;
    const supplier = await prisma_1.default.supplier.update({
        where: { id: req.params.id },
        data: { supplierName, contactPerson, phone, email, address, gstNumber, outstandingBalance },
    });
    res.json(supplier);
}
//# sourceMappingURL=suppliers.controller.js.map
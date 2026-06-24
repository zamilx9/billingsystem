"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCategories = getCategories;
exports.createCategory = createCategory;
exports.updateCategory = updateCategory;
exports.deleteCategory = deleteCategory;
const prisma_1 = __importDefault(require("../utils/prisma"));
const pagination_1 = require("../utils/pagination");
async function getCategories(req, res) {
    const { page, limit, skip, take } = (0, pagination_1.getPagination)(req);
    const [categories, total] = await prisma_1.default.$transaction([
        prisma_1.default.category.findMany({
            select: { id: true, name: true, description: true, createdAt: true },
            orderBy: { name: 'asc' },
            skip,
            take,
        }),
        prisma_1.default.category.count(),
    ]);
    (0, pagination_1.setPaginationHeaders)(res, page, limit, total);
    res.json(categories);
}
async function createCategory(req, res) {
    const { name, description } = req.body;
    if (!name)
        return res.status(400).json({ message: 'Name required' });
    const category = await prisma_1.default.category.create({ data: { name, description } });
    res.status(201).json(category);
}
async function updateCategory(req, res) {
    const { id } = req.params;
    const { name, description } = req.body;
    const category = await prisma_1.default.category.update({ where: { id }, data: { name, description } });
    res.json(category);
}
async function deleteCategory(req, res) {
    const { id } = req.params;
    await prisma_1.default.category.delete({ where: { id } });
    res.json({ message: 'Category deleted' });
}
//# sourceMappingURL=categories.controller.js.map
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getProducts = getProducts;
exports.getProduct = getProduct;
exports.createProduct = createProduct;
exports.updateProduct = updateProduct;
exports.updateProductPricing = updateProductPricing;
exports.softDeleteProduct = softDeleteProduct;
const client_1 = require("@prisma/client");
const prisma_1 = __importDefault(require("../utils/prisma"));
const pagination_1 = require("../utils/pagination");
async function getProducts(req, res) {
    const { search, categoryId, lowStock, includeTotal } = req.query;
    const { page, limit, skip, take } = (0, pagination_1.getPagination)(req);
    const shouldCount = includeTotal !== 'false';
    const filters = [client_1.Prisma.sql `p.is_active = true`];
    if (categoryId)
        filters.push(client_1.Prisma.sql `p.category_id = ${String(categoryId)}::uuid`);
    if (lowStock === 'true')
        filters.push(client_1.Prisma.sql `p.current_stock <= p.reorder_level`);
    if (search) {
        const term = `%${String(search)}%`;
        filters.push(client_1.Prisma.sql `(p.product_name ILIKE ${term} OR p.sku ILIKE ${term} OR p.barcode ILIKE ${term})`);
    }
    const whereSql = client_1.Prisma.sql `WHERE ${client_1.Prisma.join(filters, ' AND ')}`;
    const products = await prisma_1.default.$queryRaw `
    SELECT
      p.id,
      p.category_id AS "categoryId",
      p.product_name AS "productName",
      p.sku,
      p.barcode,
      p.unit_type AS "unitType",
      p.purchase_price AS "purchasePrice",
      p.retail_price AS "retailPrice",
      p.wholesale_price AS "wholesalePrice",
      p.gst_percentage AS "gstPercentage",
      p.current_stock AS "currentStock",
      p.reorder_level AS "reorderLevel",
      p.expiry_date AS "expiryDate",
      p.image_url AS "imageUrl",
      p.is_active AS "isActive",
      p.created_by AS "createdBy",
      p.created_at AS "createdAt",
      p.updated_at AS "updatedAt",
      CASE
        WHEN c.id IS NULL THEN NULL
        ELSE json_build_object('id', c.id, 'name', c.name, 'description', c.description, 'createdAt', c.created_at)
      END AS category
    FROM products p
    LEFT JOIN categories c ON c.id = p.category_id
    ${whereSql}
    ORDER BY p.product_name ASC
    LIMIT ${take} OFFSET ${skip}
  `;
    if (shouldCount) {
        const totalRows = await prisma_1.default.$queryRaw `
      SELECT COUNT(*)::bigint AS count
      FROM products p
      ${whereSql}
    `;
        (0, pagination_1.setPaginationHeaders)(res, page, limit, Number(totalRows[0]?.count || 0));
    }
    else {
        (0, pagination_1.setPaginationHeaders)(res, page, limit);
    }
    res.json(products);
}
async function getProduct(req, res) {
    const product = await prisma_1.default.product.findUnique({
        where: { id: req.params.id },
        include: { category: { select: { id: true, name: true, description: true, createdAt: true } } },
    });
    if (!product)
        return res.status(404).json({ message: 'Product not found' });
    res.json(product);
}
async function createProduct(req, res) {
    const { categoryId, productName, sku, barcode, unitType, purchasePrice, retailPrice, wholesalePrice, gstPercentage, currentStock, reorderLevel, expiryDate, imageUrl, } = req.body;
    const product = await prisma_1.default.product.create({
        data: {
            categoryId, productName, sku, barcode, unitType, purchasePrice,
            retailPrice, wholesalePrice, gstPercentage, currentStock, reorderLevel,
            expiryDate: expiryDate ? new Date(expiryDate) : null,
            imageUrl,
            createdBy: req.user.id,
        },
    });
    res.status(201).json(product);
}
async function updateProduct(req, res) {
    const { categoryId, productName, sku, barcode, unitType, currentStock, reorderLevel, expiryDate, imageUrl, } = req.body;
    const product = await prisma_1.default.product.update({
        where: { id: req.params.id },
        data: {
            categoryId, productName, sku, barcode, unitType,
            currentStock, reorderLevel,
            expiryDate: expiryDate ? new Date(expiryDate) : null,
            imageUrl,
        },
    });
    res.json(product);
}
async function updateProductPricing(req, res) {
    const { purchasePrice, retailPrice, wholesalePrice, gstPercentage } = req.body;
    const productId = req.params.id;
    const existing = await prisma_1.default.product.findUnique({ where: { id: productId } });
    if (!existing)
        return res.status(404).json({ message: 'Product not found' });
    const logs = [];
    if (purchasePrice !== undefined && purchasePrice !== existing.purchasePrice) {
        logs.push({ productId, priceType: 'purchase', oldPrice: existing.purchasePrice, newPrice: purchasePrice, changedBy: req.user.id });
    }
    if (retailPrice !== undefined && retailPrice !== existing.retailPrice) {
        logs.push({ productId, priceType: 'retail', oldPrice: existing.retailPrice, newPrice: retailPrice, changedBy: req.user.id });
    }
    if (wholesalePrice !== undefined && wholesalePrice !== existing.wholesalePrice) {
        logs.push({ productId, priceType: 'wholesale', oldPrice: existing.wholesalePrice, newPrice: wholesalePrice, changedBy: req.user.id });
    }
    const [product] = await prisma_1.default.$transaction([
        prisma_1.default.product.update({
            where: { id: productId },
            data: { purchasePrice, retailPrice, wholesalePrice, gstPercentage },
        }),
        ...logs.map((l) => prisma_1.default.priceChangeLog.create({ data: l })),
    ]);
    res.json(product);
}
async function softDeleteProduct(req, res) {
    await prisma_1.default.product.update({ where: { id: req.params.id }, data: { isActive: false } });
    res.json({ message: 'Product deactivated' });
}
//# sourceMappingURL=products.controller.js.map
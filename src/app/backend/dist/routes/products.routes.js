"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const products_controller_1 = require("../controllers/products.controller");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.get('/', auth_1.authenticate, products_controller_1.getProducts);
router.get('/:id', auth_1.authenticate, products_controller_1.getProduct);
router.post('/', auth_1.authenticate, auth_1.requireAdmin, products_controller_1.createProduct);
router.put('/:id', auth_1.authenticate, auth_1.requireAdmin, products_controller_1.updateProduct);
router.patch('/:id/pricing', auth_1.authenticate, auth_1.requireAdmin, products_controller_1.updateProductPricing);
router.delete('/:id', auth_1.authenticate, auth_1.requireAdmin, products_controller_1.softDeleteProduct);
exports.default = router;
//# sourceMappingURL=products.routes.js.map
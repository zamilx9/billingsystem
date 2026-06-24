"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const categories_controller_1 = require("../controllers/categories.controller");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.get('/', auth_1.authenticate, categories_controller_1.getCategories);
router.post('/', auth_1.authenticate, auth_1.requireAdmin, categories_controller_1.createCategory);
router.put('/:id', auth_1.authenticate, auth_1.requireAdmin, categories_controller_1.updateCategory);
router.delete('/:id', auth_1.authenticate, auth_1.requireAdmin, categories_controller_1.deleteCategory);
exports.default = router;
//# sourceMappingURL=categories.routes.js.map
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const sales_controller_1 = require("../controllers/sales.controller");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.get('/', auth_1.authenticate, sales_controller_1.getSales);
router.get('/:id', auth_1.authenticate, sales_controller_1.getSale);
router.post('/', auth_1.authenticate, sales_controller_1.createSale);
router.post('/:id/cancel', auth_1.authenticate, auth_1.requireAdmin, sales_controller_1.cancelSale);
exports.default = router;
//# sourceMappingURL=sales.routes.js.map
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const purchases_controller_1 = require("../controllers/purchases.controller");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate, auth_1.requireAdmin);
router.get('/', purchases_controller_1.getPurchases);
router.post('/', purchases_controller_1.createPurchase);
exports.default = router;
//# sourceMappingURL=purchases.routes.js.map
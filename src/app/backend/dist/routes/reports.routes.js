"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const reports_controller_1 = require("../controllers/reports.controller");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate, auth_1.requireAdmin);
router.get('/daily', reports_controller_1.dailySalesReport);
router.get('/monthly', reports_controller_1.monthlySalesReport);
router.get('/profit', reports_controller_1.profitReport);
router.get('/inventory', reports_controller_1.inventoryReport);
router.get('/cashier', reports_controller_1.cashierReport);
router.get('/expiry', reports_controller_1.expiryReport);
router.get('/z-report/:shiftId', reports_controller_1.zReport);
exports.default = router;
//# sourceMappingURL=reports.routes.js.map
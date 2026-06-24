"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const inventory_controller_1 = require("../controllers/inventory.controller");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.get('/logs', auth_1.authenticate, auth_1.requireAdmin, inventory_controller_1.getInventoryLogs);
router.post('/adjust', auth_1.authenticate, auth_1.requireAdmin, inventory_controller_1.manualAdjustment);
exports.default = router;
//# sourceMappingURL=inventory.routes.js.map
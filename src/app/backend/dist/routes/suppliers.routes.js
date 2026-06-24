"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const suppliers_controller_1 = require("../controllers/suppliers.controller");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate, auth_1.requireAdmin);
router.get('/', suppliers_controller_1.getSuppliers);
router.post('/', suppliers_controller_1.createSupplier);
router.put('/:id', suppliers_controller_1.updateSupplier);
exports.default = router;
//# sourceMappingURL=suppliers.routes.js.map
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const customers_controller_1 = require("../controllers/customers.controller");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
router.get('/', customers_controller_1.getCustomers);
router.get('/:id', customers_controller_1.getCustomer);
router.post('/', customers_controller_1.createCustomer);
router.put('/:id', customers_controller_1.updateCustomer);
exports.default = router;
//# sourceMappingURL=customers.routes.js.map
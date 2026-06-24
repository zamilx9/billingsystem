"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const suspended_bills_controller_1 = require("../controllers/suspended-bills.controller");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
router.get('/', suspended_bills_controller_1.getSuspendedBills);
router.post('/', suspended_bills_controller_1.suspendBill);
router.post('/:id/resume', suspended_bills_controller_1.resumeBill);
exports.default = router;
//# sourceMappingURL=suspended-bills.routes.js.map
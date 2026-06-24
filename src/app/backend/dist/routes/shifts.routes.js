"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const shifts_controller_1 = require("../controllers/shifts.controller");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
router.get('/', shifts_controller_1.getShifts);
router.get('/:id', shifts_controller_1.getShift);
router.post('/open', shifts_controller_1.openShift);
router.post('/:id/close', shifts_controller_1.closeShift);
exports.default = router;
//# sourceMappingURL=shifts.routes.js.map
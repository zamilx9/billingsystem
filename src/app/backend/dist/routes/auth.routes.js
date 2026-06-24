"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_controller_1 = require("../controllers/auth.controller");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.post('/login', auth_controller_1.login);
router.get('/me', auth_1.authenticate, auth_controller_1.me);
router.post('/reset-password', auth_1.authenticate, auth_1.requireAdmin, auth_controller_1.resetPassword);
exports.default = router;
//# sourceMappingURL=auth.routes.js.map
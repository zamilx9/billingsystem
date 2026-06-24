"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.login = login;
exports.me = me;
exports.resetPassword = resetPassword;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const crypto_1 = __importDefault(require("crypto"));
const prisma_1 = __importDefault(require("../utils/prisma"));
const resend_1 = require("resend");
const resend = new resend_1.Resend(process.env.RESEND_API_KEY);
function generateTemporaryPassword(length = 10) {
    return crypto_1.default.randomBytes(length).toString('base64url').slice(0, length);
}
async function sendPasswordEmail(target, temporaryPassword) {
    if (!target.email)
        return;
    try {
        await resend.emails.send({
            from: process.env.RESEND_FROM || 'POS System <noreply@yourstore.com>',
            to: target.email,
            subject: 'Your password has been reset',
            html: `<p>Hello ${target.fullName},</p><p>Your password has been reset. Temporary password: <strong>${temporaryPassword}</strong></p><p>Please change it after login.</p>`,
        });
    }
    catch {
        // Email failure should not block the password reset
    }
}
async function login(req, res) {
    const { phone, password } = req.body;
    if (!phone || !password)
        return res.status(400).json({ message: 'Phone and password required' });
    const user = await prisma_1.default.user.findUnique({ where: { phone } });
    if (!user || !user.isActive)
        return res.status(401).json({ message: 'Invalid credentials' });
    const valid = await bcryptjs_1.default.compare(password, user.passwordHash);
    if (!valid)
        return res.status(401).json({ message: 'Invalid credentials' });
    await prisma_1.default.user.update({ where: { id: user.id }, data: { lastLogin: new Date() } });
    const jwtSecret = process.env.JWT_SECRET || 'default-secret';
    const expiresIn = (process.env.JWT_EXPIRES_IN || '7d');
    const token = jsonwebtoken_1.default.sign({ id: user.id, role: user.role }, jwtSecret, { expiresIn });
    res.json({
        token,
        user: { id: user.id, fullName: user.fullName, email: user.email, phone: user.phone, role: user.role },
    });
}
async function me(req, res) {
    const user = await prisma_1.default.user.findUnique({
        where: { id: req.user.id },
        select: { id: true, fullName: true, email: true, phone: true, role: true, lastLogin: true },
    });
    if (!user)
        return res.status(404).json({ message: 'User not found' });
    res.json(user);
}
async function resetPassword(req, res) {
    const { userId, temporaryPassword } = req.body;
    if (!userId)
        return res.status(400).json({ message: 'userId required' });
    const target = await prisma_1.default.user.findUnique({ where: { id: userId } });
    if (!target)
        return res.status(404).json({ message: 'User not found' });
    const nextPassword = temporaryPassword || generateTemporaryPassword();
    const hash = await bcryptjs_1.default.hash(nextPassword, 10);
    await prisma_1.default.user.update({ where: { id: userId }, data: { passwordHash: hash } });
    await prisma_1.default.passwordResetLog.create({
        data: { userId, resetBy: req.user.id, temporaryPasswordSent: !!target.email },
    });
    await sendPasswordEmail(target, nextPassword);
    res.json({ message: 'Password reset successfully', emailed: !!target.email });
}
//# sourceMappingURL=auth.controller.js.map
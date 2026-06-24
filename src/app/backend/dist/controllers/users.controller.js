"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUsers = getUsers;
exports.createUser = createUser;
exports.updateUser = updateUser;
exports.toggleUserStatus = toggleUserStatus;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const crypto_1 = __importDefault(require("crypto"));
const prisma_1 = __importDefault(require("../utils/prisma"));
const pagination_1 = require("../utils/pagination");
const resend_1 = require("resend");
const resend = new resend_1.Resend(process.env.RESEND_API_KEY);
function generateTemporaryPassword(length = 10) {
    return crypto_1.default.randomBytes(length).toString('base64url').slice(0, length);
}
async function emailCredentials(email, fullName, password) {
    if (!email)
        return;
    try {
        await resend.emails.send({
            from: process.env.RESEND_FROM || 'POS System <noreply@yourstore.com>',
            to: email,
            subject: 'Your POS account credentials',
            html: `<p>Hello ${fullName},</p><p>Your account has been created. Temporary password: <strong>${password}</strong></p><p>Please sign in and change it after login.</p>`,
        });
    }
    catch {
        // Email failure should not block account creation
    }
}
async function getUsers(req, res) {
    const { page, limit, skip, take } = (0, pagination_1.getPagination)(req);
    const [users, total] = await prisma_1.default.$transaction([
        prisma_1.default.user.findMany({
            select: { id: true, fullName: true, email: true, phone: true, role: true, isActive: true, lastLogin: true, createdAt: true },
            orderBy: { createdAt: 'desc' },
            skip,
            take,
        }),
        prisma_1.default.user.count(),
    ]);
    (0, pagination_1.setPaginationHeaders)(res, page, limit, total);
    res.json(users);
}
async function createUser(req, res) {
    const { fullName, email, phone, password, role } = req.body;
    if (!fullName || !phone || !role)
        return res.status(400).json({ message: 'fullName, phone, role required' });
    const exists = await prisma_1.default.user.findUnique({ where: { phone } });
    if (exists)
        return res.status(409).json({ message: 'Phone already registered' });
    const generatedPassword = password || generateTemporaryPassword();
    const passwordHash = await bcryptjs_1.default.hash(generatedPassword, 10);
    const user = await prisma_1.default.user.create({
        data: { fullName, email, phone, passwordHash, role },
        select: { id: true, fullName: true, email: true, phone: true, role: true },
    });
    await emailCredentials(email, fullName, generatedPassword);
    res.status(201).json({ ...user, temporaryPassword: email ? undefined : generatedPassword });
}
async function updateUser(req, res) {
    const { id } = req.params;
    const { fullName, email, phone } = req.body;
    const user = await prisma_1.default.user.update({
        where: { id },
        data: { fullName, email, phone },
        select: { id: true, fullName: true, email: true, phone: true, role: true },
    });
    res.json(user);
}
async function toggleUserStatus(req, res) {
    const { id } = req.params;
    const user = await prisma_1.default.user.findUnique({ where: { id } });
    if (!user)
        return res.status(404).json({ message: 'User not found' });
    await prisma_1.default.user.update({ where: { id }, data: { isActive: !user.isActive } });
    res.json({ message: 'Status updated', isActive: !user.isActive });
}
//# sourceMappingURL=users.controller.js.map
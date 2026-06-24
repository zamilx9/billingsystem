import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import prisma from '../utils/prisma';
import { AuthRequest } from '../middleware/auth';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

function generateTemporaryPassword(length = 10) {
  return crypto.randomBytes(length).toString('base64url').slice(0, length);
}

async function sendPasswordEmail(target: { email: string | null; fullName: string }, temporaryPassword: string) {
  if (!target.email) return;

  try {
    await resend.emails.send({
      from: process.env.RESEND_FROM || 'POS System <noreply@yourstore.com>',
      to: target.email,
      subject: 'Your password has been reset',
      html: `<p>Hello ${target.fullName},</p><p>Your password has been reset. Temporary password: <strong>${temporaryPassword}</strong></p><p>Please change it after login.</p>`,
    });
  } catch {
    // Email failure should not block the password reset
  }
}

export async function login(req: Request, res: Response) {
  const { phone, password } = req.body;
  if (!phone || !password) return res.status(400).json({ message: 'Phone and password required' });

  const user = await prisma.user.findUnique({ where: { phone } });
  if (!user || !user.isActive) return res.status(401).json({ message: 'Invalid credentials' });

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return res.status(401).json({ message: 'Invalid credentials' });

  await prisma.user.update({ where: { id: user.id }, data: { lastLogin: new Date() } });

  const jwtSecret = process.env.JWT_SECRET || 'default-secret';
  const expiresIn = (process.env.JWT_EXPIRES_IN || '7d') as jwt.SignOptions['expiresIn'];

  const token = jwt.sign(
    { id: user.id, role: user.role },
    jwtSecret,
    { expiresIn }
  );

  res.json({
    token,
    user: { id: user.id, fullName: user.fullName, email: user.email, phone: user.phone, role: user.role },
  });
}

export async function me(req: AuthRequest, res: Response) {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
    select: { id: true, fullName: true, email: true, phone: true, role: true, lastLogin: true },
  });
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json(user);
}

export async function resetPassword(req: AuthRequest, res: Response) {
  const { userId, temporaryPassword } = req.body;
  if (!userId) return res.status(400).json({ message: 'userId required' });

  const target = await prisma.user.findUnique({ where: { id: userId } });
  if (!target) return res.status(404).json({ message: 'User not found' });

  const nextPassword = temporaryPassword || generateTemporaryPassword();
  const hash = await bcrypt.hash(nextPassword, 10);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash: hash } });

  await prisma.passwordResetLog.create({
    data: { userId, resetBy: req.user!.id, temporaryPasswordSent: !!target.email },
  });

  await sendPasswordEmail(target, nextPassword);

  res.json({ message: 'Password reset successfully', emailed: !!target.email });
}

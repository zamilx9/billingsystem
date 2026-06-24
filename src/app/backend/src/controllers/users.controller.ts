import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import prisma from '../utils/prisma';
import { getPagination, setPaginationHeaders } from '../utils/pagination';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

function generateTemporaryPassword(length = 10) {
  return crypto.randomBytes(length).toString('base64url').slice(0, length);
}

async function emailCredentials(email: string | null | undefined, fullName: string, password: string) {
  if (!email) return;

  try {
    await resend.emails.send({
      from: process.env.RESEND_FROM || 'POS System <noreply@yourstore.com>',
      to: email,
      subject: 'Your POS account credentials',
      html: `<p>Hello ${fullName},</p><p>Your account has been created. Temporary password: <strong>${password}</strong></p><p>Please sign in and change it after login.</p>`,
    });
  } catch {
    // Email failure should not block account creation
  }
}

export async function getUsers(req: Request, res: Response) {
  const { page, limit, skip, take } = getPagination(req);
  const [users, total] = await prisma.$transaction([
    prisma.user.findMany({
      select: { id: true, fullName: true, email: true, phone: true, role: true, isActive: true, lastLogin: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    }),
    prisma.user.count(),
  ]);
  setPaginationHeaders(res, page, limit, total);
  res.json(users);
}

export async function createUser(req: Request, res: Response) {
  const { fullName, email, phone, password, role } = req.body;
  if (!fullName || !phone || !role) return res.status(400).json({ message: 'fullName, phone, role required' });

  const exists = await prisma.user.findUnique({ where: { phone } });
  if (exists) return res.status(409).json({ message: 'Phone already registered' });

  const generatedPassword = password || generateTemporaryPassword();
  const passwordHash = await bcrypt.hash(generatedPassword, 10);
  const user = await prisma.user.create({
    data: { fullName, email, phone, passwordHash, role },
    select: { id: true, fullName: true, email: true, phone: true, role: true },
  });

  await emailCredentials(email, fullName, generatedPassword);

  res.status(201).json({ ...user, temporaryPassword: email ? undefined : generatedPassword });
}

export async function updateUser(req: Request, res: Response) {
  const { id } = req.params;
  const { fullName, email, phone } = req.body;

  const user = await prisma.user.update({
    where: { id },
    data: { fullName, email, phone },
    select: { id: true, fullName: true, email: true, phone: true, role: true },
  });
  res.json(user);
}

export async function toggleUserStatus(req: Request, res: Response) {
  const { id } = req.params;
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) return res.status(404).json({ message: 'User not found' });

  await prisma.user.update({ where: { id }, data: { isActive: !user.isActive } });
  res.json({ message: 'Status updated', isActive: !user.isActive });
}

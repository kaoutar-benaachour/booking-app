import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import type { z } from "zod";
import { prisma } from "../../lib/prisma.js";
import type { loginSchema, registerSchema } from "./auth.schema.js";

export const REFRESH_TOKEN_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 jours en ms

export async function register({ password, ...data }: z.infer<typeof registerSchema>) {
  const passwordHash = await bcrypt.hash(password, 12);

  return prisma.user.create({
    data: { ...data, passwordHash },
    select: { id: true, name: true, email: true, role: true }, // jamais le hash
  });
}

export async function login({ email, password }: z.infer<typeof loginSchema>) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return null;

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) return null;

  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export function findUserById(id: number) {
  return prisma.user.findUniqueOrThrow({
    where: { id },
    select: { id: true, name: true, email: true, role: true },
  });
}

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createRefreshToken(userId: number) {
  const token = randomBytes(32).toString("hex");

  await prisma.refreshToken.create({
    data: {
      tokenHash: hashToken(token),
      expiresAt: new Date(Date.now() + REFRESH_TOKEN_DURATION),
      userId,
    },
  });

  return token;
}

export async function findUserByRefreshToken(token: string) {
  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash: hashToken(token) },
    select: { expiresAt: true, user: { select: { id: true, role: true } } },
  });

  if (!stored || stored.expiresAt < new Date()) return null;
  return stored.user;
}

export function deleteRefreshToken(token: string) {
  return prisma.refreshToken.deleteMany({ where: { tokenHash: hashToken(token) } });
}

import bcrypt from "bcryptjs";
import type { z } from "zod";
import { prisma } from "../../lib/prisma.js";
import type { loginSchema, registerSchema } from "./auth.schema.js";

export async function register({ password, ...data }: z.infer<typeof registerSchema>) {
  const passwordHash = await bcrypt.hash(password, 12);

  return prisma.user.create({
    data: { ...data, passwordHash },
    select: { id: true, name: true, email: true, role: true }, // jamais le hash
  });
}

export async function login({ email, password }: z.infer<typeof loginSchema>){
  const user = await prisma.user.findUnique({ where: { email }});
  if (!user) return null;

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) return null;

  return { id: user.id, name: user.name, email: user.email, role: user.role};
}

export function findUserById(id: number) {
  return prisma.user.findUniqueOrThrow({
    where: { id },
    select: { id: true, name: true, email: true, role: true },
  });
}
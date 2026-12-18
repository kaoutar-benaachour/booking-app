import bcrypt from "bcryptjs";
import type { z } from "zod";
import { prisma } from "../../lib/prisma.js";
import type { registerSchema } from "./auth.schema.js";

export async function register({ password, ...data }: z.infer<typeof registerSchema>) {
  const passwordHash = await bcrypt.hash(password, 12);

  return prisma.user.create({
    data: { ...data, passwordHash },
    select: { id: true, name: true, email: true, role: true }, // jamais le hash
  });
}
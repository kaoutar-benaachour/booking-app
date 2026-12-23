import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";
import { registerSchema } from "../modules/auth/auth.schema.js";

const { name, email, password } = registerSchema.parse({
  name: process.env.ADMIN_NAME,
  email: process.env.ADMIN_EMAIL,
  password: process.env.ADMIN_PASSWORD,
});

const passwordHash = await bcrypt.hash(password, 12);

const admin = await prisma.user.upsert({
  where: { email },
  update: { role: "ADMIN" },
  create: { name, email, passwordHash, role: "ADMIN" },
  select: { id: true, email: true, role: true },
});

console.log("Admin prêt :", admin);

await prisma.$disconnect();

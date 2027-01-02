import { afterAll, beforeEach } from "vitest";
import { prisma } from "../src/lib/prisma.js";

if (!process.env.DATABASE_URL?.endsWith("/booking_test")) {
  throw new Error("Les tests doivent utiliser la base booking_test");
}

beforeEach(async () => {
  await prisma.$executeRaw`TRUNCATE "Appointment", "Availability", "Provider", "RefreshToken", "User", "Service" RESTART IDENTITY CASCADE`;
});

afterAll(async () => {
  await prisma.$disconnect();
});

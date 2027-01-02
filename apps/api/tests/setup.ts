import { afterAll, beforeEach } from "vitest";
import { prisma } from "../src/lib/prisma.js";
import { authLimiterStore } from "../src/middlewares/rate-limit.js";

if (!process.env.DATABASE_URL?.endsWith("/booking_test")) {
  throw new Error("Les tests doivent utiliser la base booking_test");
}

beforeEach(async () => {
  authLimiterStore.resetAll(); // chaque test repart avec un compteur vide
  await prisma.$executeRaw`TRUNCATE "Appointment", "Availability", "Provider", "RefreshToken", "User", "Service" RESTART IDENTITY CASCADE`;
});

afterAll(async () => {
  await prisma.$disconnect();
});

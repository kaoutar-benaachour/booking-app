import type { Prisma } from "../../generated/prisma/client.js";
import { prisma } from "../../lib/prisma.js";
import type { CreateProviderInput } from "./providers.schema.js";

const publicProvider = {
  id: true,
  specialty: true,
  bio: true,
  timeZone: true,
  user: { select: { name: true } },
} satisfies Prisma.ProviderSelect;

export async function createProvider({ userId, ...profile }: CreateProviderInput) {
  const existing = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { role: true },
  });
  if (existing.role !== "CLIENT") return null;

  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      role: "PROVIDER",
      provider: { create: profile },
    },
    select: { provider: { select: publicProvider } },
  });

  return user.provider;
}

export function listProviders() {
  return prisma.provider.findMany({
    select: publicProvider,
    orderBy: { id: "asc" },
  });
}

export function findProviderById(id: number) {
  return prisma.provider.findUniqueOrThrow({
    where: { id },
    select: publicProvider,
  });
}

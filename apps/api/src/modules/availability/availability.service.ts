import { prisma } from "../../lib/prisma.js";
import { toTime } from "../../lib/time.js";
import type { Slot } from "./availability.schema.js";

export async function listAvailability(providerId: number) {
  const provider = await prisma.provider.findUniqueOrThrow({
    where: { id: providerId },
    select: {
      availabilities: {
        select: { dayOfWeek: true, startMinutes: true, endMinutes: true },
        orderBy: [{ dayOfWeek: "asc" }, { startMinutes: "asc" }],
      },
    },
  });

  return provider.availabilities.map(({ dayOfWeek, startMinutes, endMinutes }) => ({
    dayOfWeek,
    start: toTime(startMinutes),
    end: toTime(endMinutes),
  }));
}

export async function replaceAvailability(userId: number, slots: Slot[]) {
  const provider = await prisma.provider.findUniqueOrThrow({
    where: { userId },
    select: { id: true },
  });

  await prisma.$transaction([
    prisma.availability.deleteMany({ where: { providerId: provider.id } }),
    prisma.availability.createMany({
      data: slots.map((slot) => ({
        providerId: provider.id,
        dayOfWeek: slot.dayOfWeek,
        startMinutes: slot.start,
        endMinutes: slot.end,
      })),
    }),
  ]);

  return listAvailability(provider.id);
}

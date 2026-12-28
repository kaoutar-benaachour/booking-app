import { prisma } from "../../lib/prisma.js";
import { generateSlots } from "./generate-slots.js";

export async function listSlots(providerId: number, serviceId: number, date: Temporal.PlainDate) {
  const [provider, service] = await Promise.all([
    prisma.provider.findUniqueOrThrow({
      where: { id: providerId },
      select: {
        timeZone: true,
        availabilities: {
          where: { dayOfWeek: date.dayOfWeek },
          select: { dayOfWeek: true, startMinutes: true, endMinutes: true },
        },
      },
    }),
    prisma.service.findUniqueOrThrow({
      where: { id: serviceId },
      select: { durationMinutes: true },
    }),
  ]);

  return generateSlots({
    date,
    timeZone: provider.timeZone,
    durationMinutes: service.durationMinutes,
    availabilities: provider.availabilities,
    now: Temporal.Now.instant(),
  });
}

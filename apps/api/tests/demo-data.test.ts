import { describe, expect, it } from "vitest";
import { prisma } from "../src/lib/prisma.js";
import { DEMO_PATIENT_EMAIL, seedDemo } from "../src/scripts/demo-data.js";

describe("seedDemo", () => {
  it("crée les services, les médecins et leurs horaires", async () => {
    await seedDemo();

    expect(await prisma.service.count()).toBe(4);
    expect(await prisma.provider.count()).toBe(4);
    expect(await prisma.availability.count()).toBeGreaterThan(0);
  });

  it("donne au patient de démo un rendez-vous à venir", async () => {
    await seedDemo();

    const upcoming = await prisma.appointment.findMany({
      where: { patient: { email: DEMO_PATIENT_EMAIL }, startsAt: { gt: new Date() } },
    });
    expect(upcoming).toHaveLength(1);
  });

  it("peut être relancé sans créer de doublons", async () => {
    await seedDemo();
    const before = {
      users: await prisma.user.count(),
      services: await prisma.service.count(),
      availabilities: await prisma.availability.count(),
      appointments: await prisma.appointment.count(),
    };

    await seedDemo();

    expect({
      users: await prisma.user.count(),
      services: await prisma.service.count(),
      availabilities: await prisma.availability.count(),
      appointments: await prisma.appointment.count(),
    }).toEqual(before);
  });

  it("ne touche pas aux données qui ne sont pas de démo", async () => {
    const other = await prisma.service.create({
      data: { name: "Service existant", durationMinutes: 15, price: 100 },
    });

    await seedDemo();

    expect(await prisma.service.findUnique({ where: { id: other.id } })).toMatchObject({
      name: "Service existant",
    });
  });

  it("garde le mot de passe des comptes déjà créés", async () => {
    await seedDemo();
    const before = await prisma.user.findUniqueOrThrow({ where: { email: DEMO_PATIENT_EMAIL } });

    await seedDemo();

    const after = await prisma.user.findUniqueOrThrow({ where: { email: DEMO_PATIENT_EMAIL } });
    expect(after.passwordHash).toBe(before.passwordHash);
  });

  it("renomme un service de démo qui porte encore son ancien nom français", async () => {
    const old = await prisma.service.create({
      data: { name: "Consultation générale", durationMinutes: 30, price: 25000 },
    });

    await seedDemo();

    expect(await prisma.service.findUnique({ where: { id: old.id } })).toMatchObject({
      name: "General consultation",
    });
    expect(await prisma.service.count()).toBe(4);
  });
});

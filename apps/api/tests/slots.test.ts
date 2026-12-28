import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../src/app.js";
import { prisma } from "../src/lib/prisma.js";

const monday = "2099-01-05";

async function setup(durationMinutes = 30) {
  const user = await prisma.user.create({
    data: { name: "Dr Sara", email: "sara@test.com", passwordHash: "x", role: "PROVIDER" },
  });
  const provider = await prisma.provider.create({
    data: {
      userId: user.id,
      specialty: "Cardiologie",
      timeZone: "Europe/Paris",
      availabilities: { create: [{ dayOfWeek: 1, startMinutes: 540, endMinutes: 630 }] },
    },
  });
  const service = await prisma.service.create({
    data: { name: "Consultation", durationMinutes, price: 2500 },
  });
  return { providerId: provider.id, serviceId: service.id };
}

function getSlots(providerId: number, query: string) {
  return request(app).get(`/providers/${providerId}/slots?${query}`);
}

describe("GET /providers/:id/slots", () => {
  it("renvoie les créneaux du jour, sans connexion (200)", async () => {
    const { providerId, serviceId } = await setup();

    const res = await getSlots(providerId, `date=${monday}&serviceId=${serviceId}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual([
      "2099-01-05T09:00:00+01:00",
      "2099-01-05T09:30:00+01:00",
      "2099-01-05T10:00:00+01:00",
    ]);
  });

  it("utilise la durée du service", async () => {
    const { providerId, serviceId } = await setup(60);

    const res = await getSlots(providerId, `date=${monday}&serviceId=${serviceId}`);

    expect(res.body).toEqual(["2099-01-05T09:00:00+01:00"]);
  });

  it("renvoie une liste vide un jour sans horaires", async () => {
    const { providerId, serviceId } = await setup();

    const res = await getSlots(providerId, `date=2099-01-06&serviceId=${serviceId}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it("renvoie une liste vide pour une date passée", async () => {
    const { providerId, serviceId } = await setup();

    const res = await getSlots(providerId, `date=2000-01-03&serviceId=${serviceId}`);

    expect(res.body).toEqual([]);
  });

  it("refuse une date qui n'existe pas (400)", async () => {
    const { providerId, serviceId } = await setup();

    const res = await getSlots(providerId, `date=2099-02-30&serviceId=${serviceId}`);

    expect(res.status).toBe(400);
    expect(res.body.errors[0].path).toEqual(["date"]);
  });

  it("exige un service (400)", async () => {
    const { providerId } = await setup();

    const res = await getSlots(providerId, `date=${monday}`);

    expect(res.status).toBe(400);
    expect(res.body.errors[0].path).toEqual(["serviceId"]);
  });

  it("répond 404 pour un médecin inconnu", async () => {
    const { serviceId } = await setup();

    const res = await getSlots(999, `date=${monday}&serviceId=${serviceId}`);

    expect(res.status).toBe(404);
  });

  it("répond 404 pour un service inconnu", async () => {
    const { providerId } = await setup();

    const res = await getSlots(providerId, `date=${monday}&serviceId=999`);

    expect(res.status).toBe(404);
  });
});

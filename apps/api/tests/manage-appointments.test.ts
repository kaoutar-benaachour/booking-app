import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../src/app.js";
import { createAccessToken, type Role } from "../src/lib/jwt.js";
import { prisma } from "../src/lib/prisma.js";

// crée un compte et renvoie son id et un access token valide
async function account(name: string, role: Role) {
  const user = await prisma.user.create({
    data: { name, email: `${name.toLowerCase()}@test.com`, passwordHash: "x", role },
  });
  return { id: user.id, token: createAccessToken(user) };
}

async function doctor(name: string) {
  const user = await account(name, "PROVIDER");
  const provider = await prisma.provider.create({
    data: {
      userId: user.id,
      specialty: "Cardiologie",
      timeZone: "Europe/Paris",
      availabilities: { create: [{ dayOfWeek: 1, startMinutes: 540, endMinutes: 630 }] },
    },
  });
  return { ...user, providerId: provider.id };
}

async function setup() {
  const sara = await doctor("Sara");
  const ali = await account("Ali", "CLIENT");
  const service = await prisma.service.create({
    data: { name: "Consultation", durationMinutes: 30, price: 2500 },
  });

  // écrit directement en base : permet de créer aussi des rendez-vous passés
  function appointment(patientId: number, providerId: number, startsAt: string) {
    const start = new Date(startsAt);
    return prisma.appointment.create({
      data: {
        patientId,
        providerId,
        serviceId: service.id,
        startsAt: start,
        endsAt: new Date(start.getTime() + 30 * 60 * 1000),
      },
    });
  }

  return { sara, ali, serviceId: service.id, appointment };
}

function get(path: string, token: string) {
  return request(app).get(path).set("Authorization", `Bearer ${token}`);
}

function cancel(id: number | string, token: string) {
  return request(app).patch(`/appointments/${id}/cancel`).set("Authorization", `Bearer ${token}`);
}

describe("GET /appointments/me", () => {
  it("renvoie mes rendez-vous : à venir d'abord, puis les passés (200)", async () => {
    const { sara, ali, appointment } = await setup();
    await appointment(ali.id, sara.providerId, "2000-01-03T08:00:00Z");
    await appointment(ali.id, sara.providerId, "2099-02-02T08:00:00Z");
    await appointment(ali.id, sara.providerId, "2001-01-01T08:00:00Z");
    await appointment(ali.id, sara.providerId, "2099-01-05T08:00:00Z");

    const res = await get("/appointments/me", ali.token);

    expect(res.status).toBe(200);
    expect(res.body.map((a: { startsAt: string }) => a.startsAt)).toEqual([
      "2099-01-05T08:00:00.000Z",
      "2099-02-02T08:00:00.000Z",
      "2001-01-01T08:00:00.000Z",
      "2000-01-03T08:00:00.000Z",
    ]);
    expect(res.body[0]).toMatchObject({
      provider: { specialty: "Cardiologie", user: { name: "Sara" } },
      service: { name: "Consultation", price: 2500 },
    });
  });

  it("ne montre pas les rendez-vous des autres patients", async () => {
    const { sara, ali, appointment } = await setup();
    const nora = await account("Nora", "CLIENT");
    await appointment(nora.id, sara.providerId, "2099-01-05T08:00:00Z");

    const res = await get("/appointments/me", ali.token);

    expect(res.body).toEqual([]);
  });

  it("est réservé aux patients (403)", async () => {
    const { sara } = await setup();

    const res = await get("/appointments/me", sara.token);

    expect(res.status).toBe(403);
  });
});

describe("GET /providers/me/appointments", () => {
  it("renvoie le planning du médecin connecté, sans ceux des autres (200)", async () => {
    const { sara, ali, appointment } = await setup();
    const omar = await doctor("Omar");
    await appointment(ali.id, sara.providerId, "2099-01-05T08:00:00Z");
    await appointment(ali.id, omar.providerId, "2099-01-05T08:00:00Z");

    const res = await get("/providers/me/appointments", sara.token);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].patient).toEqual({ id: ali.id, name: "Ali" });
  });

  it("ne révèle pas l'email du patient", async () => {
    const { sara, ali, appointment } = await setup();
    await appointment(ali.id, sara.providerId, "2099-01-05T08:00:00Z");

    const res = await get("/providers/me/appointments", sara.token);

    expect(res.body[0].patient).not.toHaveProperty("email");
  });

  it("est réservé aux médecins (403)", async () => {
    const { ali } = await setup();

    const res = await get("/providers/me/appointments", ali.token);

    expect(res.status).toBe(403);
  });
});

describe("PATCH /appointments/:id/cancel", () => {
  it("permet au patient d'annuler son rendez-vous (200)", async () => {
    const { sara, ali, appointment } = await setup();
    const booked = await appointment(ali.id, sara.providerId, "2099-01-05T08:00:00Z");

    const res = await cancel(booked.id, ali.token);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: booked.id, status: "CANCELLED" });
  });

  it("permet au médecin d'annuler un rendez-vous de son planning (200)", async () => {
    const { sara, ali, appointment } = await setup();
    const booked = await appointment(ali.id, sara.providerId, "2099-01-05T08:00:00Z");

    const res = await cancel(booked.id, sara.token);

    expect(res.status).toBe(200);
  });

  it("rend le créneau de nouveau disponible", async () => {
    const { sara, ali, serviceId, appointment } = await setup();
    const booked = await appointment(ali.id, sara.providerId, "2099-01-05T08:00:00Z");
    await cancel(booked.id, ali.token);

    const res = await request(app).get(
      `/providers/${sara.providerId}/slots?date=2099-01-05&serviceId=${serviceId}`,
    );

    expect(res.body).toContain("2099-01-05T09:00:00+01:00");
  });

  it("répond 404 pour le rendez-vous d'un autre patient, sans l'annuler", async () => {
    const { sara, ali, appointment } = await setup();
    const nora = await account("Nora", "CLIENT");
    const booked = await appointment(nora.id, sara.providerId, "2099-01-05T08:00:00Z");

    const res = await cancel(booked.id, ali.token);

    expect(res.status).toBe(404);
    const saved = await prisma.appointment.findUniqueOrThrow({ where: { id: booked.id } });
    expect(saved.status).toBe("CONFIRMED");
  });

  it("répond 404 pour le rendez-vous d'un autre médecin", async () => {
    const { sara, ali, appointment } = await setup();
    const omar = await doctor("Omar");
    const booked = await appointment(ali.id, sara.providerId, "2099-01-05T08:00:00Z");

    const res = await cancel(booked.id, omar.token);

    expect(res.status).toBe(404);
  });

  it("répond 404 pour un rendez-vous qui n'existe pas", async () => {
    const { ali } = await setup();

    const res = await cancel(9999, ali.token);

    expect(res.status).toBe(404);
  });

  it("refuse un rendez-vous déjà annulé (409)", async () => {
    const { sara, ali, appointment } = await setup();
    const booked = await appointment(ali.id, sara.providerId, "2099-01-05T08:00:00Z");
    await cancel(booked.id, ali.token);

    const res = await cancel(booked.id, ali.token);

    expect(res.status).toBe(409);
  });

  it("refuse un rendez-vous passé (409)", async () => {
    const { sara, ali, appointment } = await setup();
    const booked = await appointment(ali.id, sara.providerId, "2000-01-03T08:00:00Z");

    const res = await cancel(booked.id, ali.token);

    expect(res.status).toBe(409);
  });

  it("refuse un id invalide (400)", async () => {
    const { ali } = await setup();

    const res = await cancel("abc", ali.token);

    expect(res.status).toBe(400);
  });

  it("n'est pas ouvert aux administrateurs (403)", async () => {
    const { sara, ali, appointment } = await setup();
    const admin = await account("Admin", "ADMIN");
    const booked = await appointment(ali.id, sara.providerId, "2099-01-05T08:00:00Z");

    const res = await cancel(booked.id, admin.token);

    expect(res.status).toBe(403);
  });

  it("exige d'être connecté (401)", async () => {
    const res = await request(app).patch("/appointments/1/cancel");

    expect(res.status).toBe(401);
  });
});

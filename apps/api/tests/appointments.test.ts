import type { Request, Response } from "express";
import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import { app } from "../src/app.js";
import { prisma } from "../src/lib/prisma.js";
import { errorHandler } from "../src/middlewares/error.js";
import { tokenFor } from "./helpers.js";

// lundi 5 janvier 2099 : toujours dans le futur, même avec la vraie horloge
const nine = "2099-01-05T09:00:00+01:00";

async function setup() {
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
    data: { name: "Consultation", durationMinutes: 30, price: 2500 },
  });
  const token = await tokenFor("CLIENT");
  return { providerId: provider.id, serviceId: service.id, token };
}

function book(token: string, body: object) {
  return request(app).post("/appointments").set("Authorization", `Bearer ${token}`).send(body);
}

describe("POST /appointments", () => {
  it("réserve un créneau libre pour le patient connecté (201)", async () => {
    const { providerId, serviceId, token } = await setup();

    const res = await book(token, { providerId, serviceId, startsAt: nine });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      startsAt: "2099-01-05T08:00:00.000Z",
      endsAt: "2099-01-05T08:30:00.000Z",
      status: "CONFIRMED",
      providerId,
      serviceId,
    });
    const saved = await prisma.appointment.findUniqueOrThrow({
      where: { id: res.body.id },
      include: { patient: true },
    });
    expect(saved.patient.role).toBe("CLIENT");
  });

  it("accepte le même instant écrit en UTC", async () => {
    const { providerId, serviceId, token } = await setup();

    const res = await book(token, { providerId, serviceId, startsAt: "2099-01-05T08:00:00Z" });

    expect(res.status).toBe(201);
  });

  it("retire le créneau réservé de la liste des créneaux", async () => {
    const { providerId, serviceId, token } = await setup();
    await book(token, { providerId, serviceId, startsAt: nine });

    const res = await request(app).get(
      `/providers/${providerId}/slots?date=2099-01-05&serviceId=${serviceId}`,
    );

    expect(res.body).toEqual(["2099-01-05T09:30:00+01:00", "2099-01-05T10:00:00+01:00"]);
  });

  it("refuse un créneau déjà réservé (409)", async () => {
    const { providerId, serviceId, token } = await setup();
    await book(token, { providerId, serviceId, startsAt: nine });

    const res = await book(token, { providerId, serviceId, startsAt: nine });

    expect(res.status).toBe(409);
  });

  it("n'accepte qu'une réservation quand plusieurs arrivent en même temps", async () => {
    const { providerId, serviceId, token } = await setup();

    const responses = await Promise.all(
      [1, 2, 3, 4, 5].map(() => book(token, { providerId, serviceId, startsAt: nine })),
    );

    const statuses = responses.map((res) => res.status).sort();
    expect(statuses).toEqual([201, 409, 409, 409, 409]);
    expect(await prisma.appointment.count()).toBe(1);
  });

  it("refuse une heure qui n'est pas un créneau proposé (409)", async () => {
    const { providerId, serviceId, token } = await setup();

    const res = await book(token, { providerId, serviceId, startsAt: "2099-01-05T09:10:00+01:00" });

    expect(res.status).toBe(409);
  });

  it("refuse un créneau dans le passé (409)", async () => {
    const { providerId, serviceId, token } = await setup();

    const res = await book(token, { providerId, serviceId, startsAt: "2000-01-03T09:00:00+01:00" });

    expect(res.status).toBe(409);
  });

  it("refuse une date sans décalage horaire (400)", async () => {
    const { providerId, serviceId, token } = await setup();

    const res = await book(token, { providerId, serviceId, startsAt: "2099-01-05T09:00:00" });

    expect(res.status).toBe(400);
    expect(res.body.errors[0].path).toEqual(["startsAt"]);
  });

  it("renvoie 404 pour un médecin inconnu", async () => {
    const { serviceId, token } = await setup();

    const res = await book(token, { providerId: 9999, serviceId, startsAt: nine });

    expect(res.status).toBe(404);
  });

  it("exige d'être connecté (401)", async () => {
    const res = await request(app).post("/appointments").send({});

    expect(res.status).toBe(401);
  });

  it("est réservé aux patients (403)", async () => {
    const { providerId, serviceId } = await setup();
    const token = await tokenFor("PROVIDER");

    const res = await book(token, { providerId, serviceId, startsAt: nine });

    expect(res.status).toBe(403);
  });
});

// ces tests écrivent directement en base, sans passer par la vérification du code :
// ils prouvent que PostgreSQL bloque seul une double réservation
describe("contrainte Appointment_no_overlap", () => {
  async function appointment(startsAt: string, endsAt: string, status?: "CANCELLED") {
    const { providerId, serviceId } = await existing();
    const patient = await prisma.user.findFirstOrThrow({ where: { role: "CLIENT" } });
    return prisma.appointment.create({
      data: {
        patientId: patient.id,
        providerId,
        serviceId,
        startsAt: new Date(startsAt),
        endsAt: new Date(endsAt),
        status,
      },
    });
  }

  async function existing() {
    const provider = await prisma.provider.findFirstOrThrow();
    const service = await prisma.service.findFirstOrThrow();
    return { providerId: provider.id, serviceId: service.id };
  }

  it("refuse deux rendez-vous qui se chevauchent pour le même médecin", async () => {
    await setup();
    await appointment("2099-01-05T08:00:00Z", "2099-01-05T08:30:00Z");

    await expect(appointment("2099-01-05T08:15:00Z", "2099-01-05T08:45:00Z")).rejects.toThrow(
      "Appointment_no_overlap",
    );
  });

  it("accepte deux rendez-vous qui se touchent", async () => {
    await setup();
    await appointment("2099-01-05T08:00:00Z", "2099-01-05T08:30:00Z");

    await expect(appointment("2099-01-05T08:30:00Z", "2099-01-05T09:00:00Z")).resolves.toBeTruthy();
  });

  it("ignore les rendez-vous annulés", async () => {
    await setup();
    await appointment("2099-01-05T08:00:00Z", "2099-01-05T08:30:00Z", "CANCELLED");

    await expect(appointment("2099-01-05T08:00:00Z", "2099-01-05T08:30:00Z")).resolves.toBeTruthy();
  });

  it("est traduite en 409 par le gestionnaire d'erreurs", async () => {
    await setup();
    await appointment("2099-01-05T08:00:00Z", "2099-01-05T08:30:00Z");
    const error = await appointment("2099-01-05T08:00:00Z", "2099-01-05T08:30:00Z").catch((e) => e);
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };

    errorHandler(error, {} as Request, res as unknown as Response, () => {});

    expect(res.status).toHaveBeenCalledWith(409);
  });
});

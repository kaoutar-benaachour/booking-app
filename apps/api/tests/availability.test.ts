import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../src/app.js";
import { prisma } from "../src/lib/prisma.js";
import { tokenFor } from "./helpers.js";

const monday = { dayOfWeek: 1, start: "09:00", end: "12:30" };
const tuesday = { dayOfWeek: 2, start: "14:00", end: "18:00" };

async function doctorToken() {
  const token = await tokenFor("PROVIDER");
  const user = await prisma.user.findUniqueOrThrow({ where: { email: "provider@test.com" } });
  const provider = await prisma.provider.create({
    data: { userId: user.id, specialty: "Cardiologie", timeZone: "Europe/Paris" },
  });
  return { token, providerId: provider.id };
}

function putAvailability(token: string, slots: unknown) {
  return request(app)
    .put("/providers/me/availability")
    .set("Authorization", `Bearer ${token}`)
    .send({ slots });
}

describe("PUT /providers/me/availability", () => {
  it("refuse sans token (401)", async () => {
    const res = await request(app).put("/providers/me/availability").send({ slots: [] });

    expect(res.status).toBe(401);
  });

  it("refuse un client (403)", async () => {
    const token = await tokenFor("CLIENT");

    const res = await putAvailability(token, [monday]);

    expect(res.status).toBe(403);
  });

  it("enregistre les plages et les renvoie triées (200)", async () => {
    const { token } = await doctorToken();

    const res = await putAvailability(token, [tuesday, monday]);

    expect(res.status).toBe(200);
    expect(res.body).toEqual([monday, tuesday]);
  });

  it("remplace les anciennes plages", async () => {
    const { token } = await doctorToken();
    await putAvailability(token, [monday, tuesday]);

    const res = await putAvailability(token, [tuesday]);

    expect(res.body).toEqual([tuesday]);
    expect(await prisma.availability.count()).toBe(1);
  });

  it("accepte une liste vide pour tout effacer", async () => {
    const { token } = await doctorToken();
    await putAvailability(token, [monday]);

    const res = await putAvailability(token, []);

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it("refuse un chevauchement (400) et garde les anciennes plages", async () => {
    const { token, providerId } = await doctorToken();
    await putAvailability(token, [monday]);

    const res = await putAvailability(token, [
      monday,
      { dayOfWeek: 1, start: "12:00", end: "13:00" },
    ]);

    expect(res.status).toBe(400);
    const after = await request(app).get(`/providers/${providerId}/availability`);
    expect(after.body).toEqual([monday]);
  });

  it("répond 404 si le médecin n'a pas de profil", async () => {
    const token = await tokenFor("PROVIDER");

    const res = await putAvailability(token, [monday]);

    expect(res.status).toBe(404);
  });
});

describe("GET /providers/:id/availability", () => {
  it("est public", async () => {
    const { token, providerId } = await doctorToken();
    await putAvailability(token, [monday]);

    const res = await request(app).get(`/providers/${providerId}/availability`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual([monday]);
  });

  it("répond 404 pour un médecin inconnu", async () => {
    const res = await request(app).get("/providers/999/availability");

    expect(res.status).toBe(404);
  });

  it("répond 400 pour un id invalide", async () => {
    const res = await request(app).get("/providers/abc/availability");

    expect(res.status).toBe(400);
  });
});

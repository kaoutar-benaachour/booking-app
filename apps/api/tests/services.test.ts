import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../src/app.js";
import type { Role } from "../src/lib/jwt.js";
import { prisma } from "../src/lib/prisma.js";

const consultation = { name: "Consultation", durationMinutes: 30, price: 5000 };

async function tokenFor(role: Role) {
  const user = {
    name: "Test User",
    email: `${role.toLowerCase()}@test.com`,
    password: "motdepasse123",
  };

  await request(app).post("/auth/register").send(user);
  await prisma.user.update({ where: { email: user.email }, data: { role } });

  const res = await request(app)
    .post("/auth/login")
    .send({ email: user.email, password: user.password });
  return res.body.accessToken;
}

describe("GET /services", () => {
  it("est accessible sans connexion", async () => {
    const res = await request(app).get("/services");

    expect(res.status).toBe(200);
  });
});

describe("POST /services", () => {
  it("refuse sans token (401)", async () => {
    const res = await request(app).post("/services").send(consultation);

    expect(res.status).toBe(401);
  });

  it("refuse un client (403)", async () => {
    const token = await tokenFor("CLIENT");

    const res = await request(app)
      .post("/services")
      .set("Authorization", `Bearer ${token}`)
      .send(consultation);

    expect(res.status).toBe(403);
  });

  it("autorise un admin (201)", async () => {
    const token = await tokenFor("ADMIN");

    const res = await request(app)
      .post("/services")
      .set("Authorization", `Bearer ${token}`)
      .send(consultation);

    expect(res.status).toBe(201);
    expect(res.body).toEqual({ id: expect.any(Number), ...consultation });
  });
});

describe("DELETE /services/:id", () => {
  it("un client ne peut pas supprimer, le service existe toujours", async () => {
    const service = await prisma.service.create({ data: consultation });
    const token = await tokenFor("CLIENT");

    const res = await request(app)
      .delete(`/services/${service.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(await prisma.service.findUnique({ where: { id: service.id } })).not.toBeNull();
  });

  it("un admin peut supprimer", async () => {
    const service = await prisma.service.create({ data: consultation });
    const token = await tokenFor("ADMIN");

    const res = await request(app)
      .delete(`/services/${service.id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(204);
    expect(await prisma.service.findUnique({ where: { id: service.id } })).toBeNull();
  });
});

describe("PATCH /services/:id", () => {
  it("un client ne peut pas modifier (403)", async () => {
    const service = await prisma.service.create({ data: consultation });
    const token = await tokenFor("CLIENT");

    const res = await request(app)
      .patch(`/services/${service.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ price: 0 });

    expect(res.status).toBe(403);
    expect(await prisma.service.findUnique({ where: { id: service.id } })).toMatchObject({
      price: 5000,
    });
  });

  it("un admin peut modifier (200)", async () => {
    const service = await prisma.service.create({ data: consultation });
    const token = await tokenFor("ADMIN");

    const res = await request(app)
      .patch(`/services/${service.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ price: 6000 });

    expect(res.status).toBe(200);
    expect(res.body.price).toBe(6000);
  });
});

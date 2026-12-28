import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../src/app.js";
import { prisma } from "../src/lib/prisma.js";
import { tokenFor } from "./helpers.js";

const doctor = { name: "Dr Sara", email: "sara@test.com", password: "motdepasse123" };
const profile = {
  specialty: "Cardiologie",
  bio: "15 ans d'expérience",
  timeZone: "Africa/Casablanca",
};

async function registerDoctor() {
  const res = await request(app).post("/auth/register").send(doctor);
  return res.body.id;
}

function postProvider(token: string, body: object) {
  return request(app).post("/providers").set("Authorization", `Bearer ${token}`).send(body);
}

describe("POST /providers", () => {
  it("refuse sans token (401)", async () => {
    const res = await request(app).post("/providers").send(profile);

    expect(res.status).toBe(401);
  });

  it("refuse un client (403)", async () => {
    const userId = await registerDoctor();
    const token = await tokenFor("CLIENT");

    const res = await postProvider(token, { userId, ...profile });

    expect(res.status).toBe(403);
  });

  it("crée le profil et passe l'utilisateur en PROVIDER (201)", async () => {
    const userId = await registerDoctor();
    const token = await tokenFor("ADMIN");

    const res = await postProvider(token, { userId, ...profile });

    expect(res.status).toBe(201);
    expect(res.body).toEqual({ id: expect.any(Number), ...profile, user: { name: "Dr Sara" } });
    const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
    expect(user.role).toBe("PROVIDER");
  });

  it("refuse un deuxième profil pour le même utilisateur (409)", async () => {
    const userId = await registerDoctor();
    const token = await tokenFor("ADMIN");
    await postProvider(token, { userId, ...profile });

    const res = await postProvider(token, { userId, ...profile });

    expect(res.status).toBe(409);
  });

  it("refuse de transformer un admin en médecin (409)", async () => {
    const token = await tokenFor("ADMIN");
    const admin = await prisma.user.findUniqueOrThrow({ where: { email: "admin@test.com" } });

    const res = await postProvider(token, { userId: admin.id, ...profile });

    expect(res.status).toBe(409);
    const after = await prisma.user.findUniqueOrThrow({ where: { id: admin.id } });
    expect(after.role).toBe("ADMIN");
  });

  it("renvoie 404 pour un utilisateur inconnu", async () => {
    const token = await tokenFor("ADMIN");

    const res = await postProvider(token, { userId: 999, ...profile });

    expect(res.status).toBe(404);
  });

  it("refuse des données invalides (400)", async () => {
    const userId = await registerDoctor();
    const token = await tokenFor("ADMIN");

    const res = await postProvider(token, { userId, specialty: "" });

    expect(res.status).toBe(400);
  });

  it("refuse un fuseau qui n'est pas un nom IANA (400)", async () => {
    const userId = await registerDoctor();
    const token = await tokenFor("ADMIN");

    const res = await postProvider(token, { userId, ...profile, timeZone: "+01:00" });

    expect(res.status).toBe(400);
    expect(res.body.errors[0].path).toEqual(["timeZone"]);
  });
});

describe("GET /providers", () => {
  it("liste les médecins sans connexion et sans leur email", async () => {
    const userId = await registerDoctor();
    await postProvider(await tokenFor("ADMIN"), { userId, ...profile });

    const res = await request(app).get("/providers");

    expect(res.status).toBe(200);
    expect(res.body).toEqual([{ id: expect.any(Number), ...profile, user: { name: "Dr Sara" } }]);
  });
});

describe("GET /providers/:id", () => {
  it("renvoie 404 pour un médecin inconnu", async () => {
    const res = await request(app).get("/providers/999");

    expect(res.status).toBe(404);
  });

  it("renvoie 400 pour un id invalide", async () => {
    const res = await request(app).get("/providers/abc");

    expect(res.status).toBe(400);
  });
});

import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { app } from "../src/app.js";

const sara = { name: "Sara Test", email: "sara@test.com", password: "motdepasse123" };

async function loginSara() {
  await request(app).post("/auth/register").send(sara);
  return request(app).post("/auth/login").send({ email: sara.email, password: sara.password });
}

describe("POST /auth/register", () => {
  it("crée un client sans renvoyer le mot de passe", async () => {
    const res = await request(app).post("/auth/register").send(sara);

    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      id: expect.any(Number),
      name: "Sara Test",
      email: "sara@test.com",
      role: "CLIENT",
    });
  });

  it("refuse un email déjà utilisé", async () => {
    await request(app).post("/auth/register").send(sara);
    const res = await request(app).post("/auth/register").send(sara);

    expect(res.status).toBe(409);
  });
});

describe("POST /auth/login", () => {
  beforeEach(async () => {
    await request(app).post("/auth/register").send(sara);
  });

  it("connecte avec les bons identifiants", async () => {
    const res = await request(app)
      .post("/auth/login")
      .send({ email: sara.email, password: sara.password });

    expect(res.status).toBe(200);
    expect(res.body.accessToken).toEqual(expect.any(String));
    expect(res.body.user).toEqual({
      id: expect.any(Number),
      name: "Sara Test",
      email: "sara@test.com",
      role: "CLIENT",
    });
    expect(res.headers["set-cookie"][0]).toContain("HttpOnly");
    expect(res.headers["set-cookie"][0]).toContain("Path=/;");
    expect(res.headers["set-cookie"][0]).toContain("SameSite=Strict");
  });

  it("accepte l'email en majuscules", async () => {
    const res = await request(app)
      .post("/auth/login")
      .send({ email: "Sara@Test.com", password: sara.password });

    expect(res.status).toBe(200);
  });

  it("refuse un mauvais mot de passe", async () => {
    const res = await request(app)
      .post("/auth/login")
      .send({ email: sara.email, password: "mauvais" });

    expect(res.status).toBe(401);
  });

  it("refuse un email inconnu avec le même message", async () => {
    const res = await request(app)
      .post("/auth/login")
      .send({ email: "inconnu@test.com", password: sara.password });

    expect(res.status).toBe(401);
    expect(res.body.message).toBe("Email ou mot de passe incorrect");
  });
});

describe("GET /auth/me", () => {
  it("renvoie le profil avec un token valide", async () => {
    const login = await loginSara();

    const res = await request(app)
      .get("/auth/me")
      .set("Authorization", `Bearer ${login.body.accessToken}`);

    expect(res.status).toBe(200);
    expect(res.body.email).toBe("sara@test.com");
  });

  it("refuse une requête sans token", async () => {
    const res = await request(app).get("/auth/me");

    expect(res.status).toBe(401);
  });

  it("refuse un token modifié", async () => {
    const login = await loginSara();

    const res = await request(app)
      .get("/auth/me")
      .set("Authorization", `Bearer ${login.body.accessToken}x`);

    expect(res.status).toBe(401);
  });
});

describe("POST /auth/refresh et /auth/logout", () => {
  it("renvoie un nouvel access token avec le cookie", async () => {
    const login = await loginSara();
    const cookie = login.headers["set-cookie"];

    const res = await request(app).post("/auth/refresh").set("Cookie", cookie);

    expect(res.status).toBe(200);
    expect(res.body.accessToken).toEqual(expect.any(String));
  });

  it("refuse le renouvellement sans cookie", async () => {
    const res = await request(app).post("/auth/refresh");

    expect(res.status).toBe(401);
  });

  it("refuse un refresh token copié après la déconnexion", async () => {
    const login = await loginSara();
    const cookie = login.headers["set-cookie"];

    const logout = await request(app).post("/auth/logout").set("Cookie", cookie);
    expect(logout.status).toBe(204);

    const res = await request(app).post("/auth/refresh").set("Cookie", cookie);
    expect(res.status).toBe(401);
  });
});

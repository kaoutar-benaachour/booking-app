import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../src/app.js";

describe("en-têtes de sécurité (helmet)", () => {
  it("ajoute les en-têtes de protection", async () => {
    const res = await request(app).get("/health");

    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["x-frame-options"]).toBe("SAMEORIGIN");
    expect(res.headers["content-security-policy"]).toBeDefined();
  });

  it("ne révèle pas qu'on utilise Express", async () => {
    const res = await request(app).get("/health");

    expect(res.headers["x-powered-by"]).toBeUndefined();
  });
});

describe("CORS", () => {
  it("autorise le frontend connu, cookies compris", async () => {
    const res = await request(app).get("/health").set("Origin", "http://localhost:5173");

    expect(res.headers["access-control-allow-origin"]).toBe("http://localhost:5173");
    expect(res.headers["access-control-allow-credentials"]).toBe("true");
  });

  it("n'autorise pas un site inconnu", async () => {
    const res = await request(app).get("/health").set("Origin", "https://site-malveillant.com");

    expect(res.headers["access-control-allow-origin"]).toBeUndefined();
  });

  it("répond à la requête préalable (preflight) du navigateur", async () => {
    const res = await request(app)
      .options("/appointments")
      .set("Origin", "http://localhost:5173")
      .set("Access-Control-Request-Method", "POST")
      .set("Access-Control-Request-Headers", "Authorization, Content-Type");

    expect(res.status).toBe(204);
    expect(res.headers["access-control-allow-methods"]).toContain("POST");
  });
});

describe("limitation des tentatives (rate limiting)", () => {
  const wrong = { email: "ali@test.com", password: "mauvais-mot-de-passe" };

  it("bloque après 10 tentatives de connexion (429)", async () => {
    for (let i = 0; i < 10; i++) {
      const res = await request(app).post("/auth/login").send(wrong);
      expect(res.status).toBe(401);
    }

    const res = await request(app).post("/auth/login").send(wrong);

    expect(res.status).toBe(429);
    expect(res.body.message).toBe("Trop de tentatives, réessayez dans 15 minutes");
  });

  it("compte aussi les inscriptions", async () => {
    for (let i = 0; i < 10; i++) {
      await request(app).post("/auth/login").send(wrong);
    }

    const res = await request(app)
      .post("/auth/register")
      .send({ name: "Ali", email: "ali@test.com", password: "motdepasse123" });

    expect(res.status).toBe(429);
  });

  it("indique au client combien de tentatives il lui reste", async () => {
    const res = await request(app).post("/auth/login").send(wrong);

    expect(res.headers.ratelimit).toContain("r=9");
  });

  it("ne limite pas les autres routes", async () => {
    for (let i = 0; i < 11; i++) {
      await request(app).post("/auth/login").send(wrong);
    }

    const res = await request(app).get("/health");

    expect(res.status).toBe(200);
  });
});

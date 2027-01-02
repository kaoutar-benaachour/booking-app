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

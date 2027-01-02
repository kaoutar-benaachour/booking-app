import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../src/app.js";

describe("GET /docs", () => {
  it("sert le document OpenAPI", async () => {
    const res = await request(app).get("/docs/openapi.json");

    expect(res.status).toBe(200);
    expect(res.body.openapi).toBe("3.1.0");
    expect(Object.keys(res.body.paths)).toEqual([
      "/health",
      "/auth/register",
      "/auth/login",
      "/auth/me",
      "/auth/refresh",
      "/auth/logout",
      "/services",
      "/services/{id}",
      "/providers",
      "/providers/{id}",
      "/providers/{id}/availability",
      "/providers/me/availability",
      "/providers/{id}/slots",
      "/appointments",
      "/appointments/me",
      "/appointments/{id}/cancel",
      "/providers/me/appointments",
    ]);
  });

  it("affiche la page Swagger UI", async () => {
    const res = await request(app).get("/docs/");

    expect(res.status).toBe(200);
    expect(res.text).toContain("swagger-ui");
  });

  it("sert la page Swagger, avec les fichiers du CDN vérifiés par leur empreinte", async () => {
    const res = await request(app).get("/docs");

    expect(res.status).toBe(200);
    expect(res.type).toBe("text/html");
    expect(res.text).toContain('src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@');
    expect(res.text).toMatch(/integrity="sha384-/);
    expect(res.text).toContain('src="/docs/init.js"');
  });

  it("sert le script de démarrage de Swagger", async () => {
    const res = await request(app).get("/docs/init.js");

    expect(res.type).toBe("text/javascript");
    expect(res.text).toContain('url: "/docs/openapi.json"');
  });

  it("autorise le CDN dans la politique de sécurité du contenu", async () => {
    const res = await request(app).get("/docs");

    expect(res.headers["content-security-policy"]).toContain(
      "script-src 'self' https://cdn.jsdelivr.net",
    );
  });
});

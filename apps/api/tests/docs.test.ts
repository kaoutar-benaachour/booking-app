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
});

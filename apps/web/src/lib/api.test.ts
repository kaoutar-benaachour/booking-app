import { describe, expect, it } from "vitest";
import { mockApi } from "@/test/render";
import { ApiError, api, getAccessToken, setAccessToken } from "./api";

describe("api", () => {
  it("sends the access token in the Authorization header", async () => {
    setAccessToken("token-1");
    const fetch = mockApi({ "GET /api/appointments/me": { status: 200, body: [] } });

    await api("/appointments/me");

    const headers = new Headers(fetch.mock.calls[0][1]?.headers);
    expect(headers.get("Authorization")).toBe("Bearer token-1");
  });

  it("refreshes an expired token and replays the request once", async () => {
    setAccessToken("expired");
    const fetch = mockApi({
      "GET /api/appointments/me": (init) =>
        new Headers(init.headers).get("Authorization") === "Bearer fresh"
          ? { status: 200, body: ["ok"] }
          : { status: 401 },
      "POST /api/auth/refresh": { status: 200, body: { accessToken: "fresh" } },
    });

    await expect(api("/appointments/me")).resolves.toEqual(["ok"]);
    expect(getAccessToken()).toBe("fresh");
    expect(fetch).toHaveBeenCalledTimes(3); // requête, renouvellement, requête rejouée
  });

  it("shares a single refresh between simultaneous 401 responses", async () => {
    setAccessToken("expired");
    const fetch = mockApi({
      "GET /api/appointments/me": (init) =>
        new Headers(init.headers).get("Authorization") === "Bearer fresh"
          ? { status: 200, body: [] }
          : { status: 401 },
      "POST /api/auth/refresh": { status: 200, body: { accessToken: "fresh" } },
    });

    await Promise.all([api("/appointments/me"), api("/appointments/me")]);

    const refreshes = fetch.mock.calls.filter(([url]) => url === "/api/auth/refresh");
    expect(refreshes).toHaveLength(1);
  });

  it("gives up when the session cannot be renewed", async () => {
    setAccessToken("expired");
    mockApi({ "GET /api/appointments/me": { status: 401 } });

    await expect(api("/appointments/me")).rejects.toEqual(new ApiError(401));
    expect(getAccessToken()).toBeNull();
  });
});

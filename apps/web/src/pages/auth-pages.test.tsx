import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { mockApi, renderAt } from "@/test/render";

const ali = { id: 1, name: "Ali Demo", email: "ali@example.com", role: "CLIENT" };

async function fillLogin(email: string, password: string) {
  await userEvent.type(await screen.findByLabelText("Email"), email);
  await userEvent.type(screen.getByLabelText("Password"), password);
  await userEvent.click(screen.getByRole("button", { name: "Sign in" }));
}

describe("sign in", () => {
  it("signs in and returns to the requested page", async () => {
    mockApi({ "POST /api/auth/login": { status: 200, body: { accessToken: "t", user: ali } } });
    const { router } = renderAt("/login?next=%2Fappointments");

    await fillLogin("ali@example.com", "motdepasse123");

    await waitFor(() => expect(router.state.location.pathname).toBe("/appointments"));
    expect(await screen.findByRole("heading", { name: "My appointments" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Account menu" })).toBeInTheDocument();
  });

  it("shows a clear message for wrong credentials", async () => {
    mockApi({ "POST /api/auth/login": { status: 401 } });
    renderAt("/login");

    await fillLogin("ali@example.com", "wrong-password");

    expect(await screen.findByRole("alert")).toHaveTextContent("Wrong email or password.");
  });

  it("explains the rate limit", async () => {
    mockApi({ "POST /api/auth/login": { status: 429 } });
    renderAt("/login");

    await fillLogin("ali@example.com", "wrong-password");

    expect(await screen.findByRole("alert")).toHaveTextContent("Too many attempts");
  });
});

describe("sign up", () => {
  it("validates the form before calling the API", async () => {
    const fetch = mockApi({});
    renderAt("/register");

    await userEvent.click(await screen.findByRole("button", { name: "Create account" }));

    expect(await screen.findByText("Enter your full name")).toBeInTheDocument();
    expect(screen.getByText("Enter a valid email address")).toBeInTheDocument();
    expect(screen.getByText("Use at least 8 characters")).toBeInTheDocument();
    expect(fetch.mock.calls.some(([url]) => url === "/api/auth/register")).toBe(false);
  });

  it("creates the account and signs in", async () => {
    mockApi({
      "POST /api/auth/register": { status: 201, body: ali },
      "POST /api/auth/login": { status: 200, body: { accessToken: "t", user: ali } },
      "GET /api/providers": { status: 200, body: [] },
    });
    const { router } = renderAt("/register");

    await userEvent.type(await screen.findByLabelText("Full name"), "Ali Demo");
    await userEvent.type(screen.getByLabelText("Email"), "ali@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "motdepasse123");
    await userEvent.click(screen.getByRole("button", { name: "Create account" }));

    await waitFor(() => expect(router.state.location.pathname).toBe("/doctors"));
  });

  it("reports an email that is already used", async () => {
    mockApi({ "POST /api/auth/register": { status: 409 } });
    renderAt("/register");

    await userEvent.type(await screen.findByLabelText("Full name"), "Ali Demo");
    await userEvent.type(screen.getByLabelText("Email"), "ali@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "motdepasse123");
    await userEvent.click(screen.getByRole("button", { name: "Create account" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("already exists");
  });
});

describe("protected pages", () => {
  it("sends visitors to sign in, keeping the requested page", async () => {
    mockApi({});
    const { router } = renderAt("/appointments");

    await waitFor(() => expect(router.state.location.pathname).toBe("/login"));
    expect(router.state.location.search).toBe("?next=%2Fappointments");
  });

  it("restores the session from the cookie on page load", async () => {
    mockApi({
      "POST /api/auth/refresh": { status: 200, body: { accessToken: "t" } },
      "GET /api/auth/me": { status: 200, body: ali },
    });

    renderAt("/appointments");

    expect(await screen.findByRole("heading", { name: "My appointments" })).toBeInTheDocument();
  });

  it("hides patient pages from doctors", async () => {
    mockApi({
      "POST /api/auth/refresh": { status: 200, body: { accessToken: "t" } },
      "GET /api/auth/me": { status: 200, body: { ...ali, role: "PROVIDER" } },
    });

    renderAt("/appointments");

    expect(await screen.findByRole("heading", { name: "Page not found" })).toBeInTheDocument();
  });
});

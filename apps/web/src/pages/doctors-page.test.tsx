import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { mockApi, renderAt } from "@/test/render";

const providers = [
  {
    id: 1,
    specialty: "Cardiology",
    bio: "Heart checkups.",
    timeZone: "Africa/Casablanca",
    user: { name: "Dr Salma Bennani" },
  },
  {
    id: 2,
    specialty: "Pediatrics",
    bio: null,
    timeZone: "America/Toronto",
    user: { name: "Dr Emily Carter" },
  },
];

describe("DoctorsPage", () => {
  it("lists the doctors from the API", async () => {
    mockApi({ "GET /api/providers": { status: 200, body: providers } });

    renderAt("/doctors");

    expect(await screen.findByText("Dr Salma Bennani")).toBeInTheDocument();
    expect(screen.getByText("Toronto")).toBeInTheDocument();
  });

  it("filters by name or specialty", async () => {
    mockApi({ "GET /api/providers": { status: 200, body: providers } });
    renderAt("/doctors");
    await screen.findByText("Dr Salma Bennani");

    await userEvent.type(screen.getByLabelText("Search doctors"), "pedia");

    expect(screen.queryByText("Dr Salma Bennani")).not.toBeInTheDocument();
    expect(screen.getByText("Dr Emily Carter")).toBeInTheDocument();
  });

  it("shows an error with a retry button", async () => {
    mockApi({ "GET /api/providers": { status: 500 } });

    renderAt("/doctors");

    expect(await screen.findByText("We couldn't load the doctors.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });
});

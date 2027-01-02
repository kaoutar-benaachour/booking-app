import { screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { renderAt } from "@/test/render";

it("shows a 404 page for unknown URLs", () => {
  renderAt("/this-page-does-not-exist");

  expect(screen.getByRole("heading", { name: "Page not found" })).toBeInTheDocument();
});

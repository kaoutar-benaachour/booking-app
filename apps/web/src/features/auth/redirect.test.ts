import { describe, expect, it } from "vitest";
import { safeNext } from "./redirect";

describe("safeNext", () => {
  it("keeps an internal path", () => {
    expect(safeNext("/appointments?tab=past")).toBe("/appointments?tab=past");
  });

  it("refuses external or missing destinations", () => {
    expect(safeNext("https://evil.example")).toBe("/doctors");
    expect(safeNext("//evil.example")).toBe("/doctors");
    expect(safeNext("/\\evil.example")).toBe("/doctors");
    expect(safeNext(null)).toBe("/doctors");
  });
});

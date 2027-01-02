import { describe, expect, it } from "vitest";
import { cityOf, initialsOf, offsetOf } from "./time";

describe("time helpers", () => {
  it("extracts the city from a time zone", () => {
    expect(cityOf("America/New_York")).toBe("New York");
  });

  it("formats the offset of a time zone at a given date", () => {
    expect(offsetOf("Europe/Paris", new Date("2027-01-15T12:00:00Z"))).toBe("GMT+1");
    expect(offsetOf("Europe/Paris", new Date("2027-07-15T12:00:00Z"))).toBe("GMT+2");
  });

  it("builds initials without the title", () => {
    expect(initialsOf("Dr Salma Bennani")).toBe("SB");
  });
});

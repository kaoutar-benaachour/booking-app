import { describe, expect, it } from "vitest";
import { availabilitySchema } from "../src/modules/availability/availability.schema.js";

function parse(slots: unknown) {
  return availabilitySchema.safeParse({ slots });
}

describe("availabilitySchema", () => {
  it("convertit les heures en minutes", () => {
    const result = parse([{ dayOfWeek: 1, start: "09:00", end: "12:30" }]);

    expect(result.data).toEqual({ slots: [{ dayOfWeek: 1, start: 540, end: 750 }] });
  });

  it("refuse un format d'heure invalide", () => {
    expect(parse([{ dayOfWeek: 1, start: "9:00", end: "12:00" }]).success).toBe(false);
    expect(parse([{ dayOfWeek: 1, start: "09:00", end: "24:30" }]).success).toBe(false);
  });

  it("accepte une plage qui finit à minuit", () => {
    expect(parse([{ dayOfWeek: 5, start: "20:00", end: "24:00" }]).success).toBe(true);
  });

  it("refuse un jour hors de 1 à 7", () => {
    expect(parse([{ dayOfWeek: 8, start: "09:00", end: "12:00" }]).success).toBe(false);
  });

  it("refuse une fin avant le début", () => {
    const result = parse([{ dayOfWeek: 1, start: "12:00", end: "09:00" }]);

    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual(["slots", 0, "end"]);
  });

  it("refuse deux plages qui se chevauchent le même jour", () => {
    const result = parse([
      { dayOfWeek: 1, start: "09:00", end: "12:00" },
      { dayOfWeek: 1, start: "11:00", end: "13:00" },
    ]);

    expect(result.success).toBe(false);
  });

  it("accepte des plages qui se touchent, ou les mêmes heures un autre jour", () => {
    expect(
      parse([
        { dayOfWeek: 1, start: "09:00", end: "12:00" },
        { dayOfWeek: 1, start: "12:00", end: "13:00" },
        { dayOfWeek: 2, start: "09:00", end: "12:00" },
      ]).success,
    ).toBe(true);
  });
});

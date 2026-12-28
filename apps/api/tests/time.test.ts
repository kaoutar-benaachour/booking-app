import { describe, expect, it } from "vitest";
import { isTimeZone, toMinutes, toTime } from "../src/lib/time.js";

describe("toMinutes", () => {
  it("convertit une heure en minutes depuis minuit", () => {
    expect(toMinutes("00:00")).toBe(0);
    expect(toMinutes("09:00")).toBe(540);
    expect(toMinutes("12:30")).toBe(750);
    expect(toMinutes("24:00")).toBe(1440);
  });
});

describe("toTime", () => {
  it("convertit des minutes en heure HH:MM", () => {
    expect(toTime(0)).toBe("00:00");
    expect(toTime(545)).toBe("09:05");
    expect(toTime(750)).toBe("12:30");
    expect(toTime(1440)).toBe("24:00");
  });

  it("est l'inverse de toMinutes", () => {
    for (const time of ["07:05", "13:45", "23:59"]) {
      expect(toTime(toMinutes(time))).toBe(time);
    }
  });
});

describe("isTimeZone", () => {
  it("accepte les noms de fuseaux IANA", () => {
    expect(isTimeZone("Europe/Paris")).toBe(true);
    expect(isTimeZone("Africa/Casablanca")).toBe(true);
    expect(isTimeZone("America/Argentina/Buenos_Aires")).toBe(true);
    expect(isTimeZone("UTC")).toBe(true);
  });

  it("refuse les décalages fixes et les noms inconnus", () => {
    expect(isTimeZone("+01:00")).toBe(false);
    expect(isTimeZone("-05:00")).toBe(false);
    expect(isTimeZone("Mars/Olympus")).toBe(false);
    expect(isTimeZone("")).toBe(false);
  });
});

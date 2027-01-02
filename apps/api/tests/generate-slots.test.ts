import { describe, expect, it } from "vitest";
import { type GenerateSlotsInput, generateSlots } from "../src/modules/slots/generate-slots.js";

const monday = Temporal.PlainDate.from("2027-01-04");
const longAgo = Temporal.Instant.from("2000-01-01T00:00:00Z");

function slots(overrides: Partial<GenerateSlotsInput> = {}) {
  return generateSlots({
    date: monday,
    timeZone: "Europe/Paris",
    durationMinutes: 30,
    availabilities: [{ dayOfWeek: 1, startMinutes: 540, endMinutes: 630 }],
    now: longAgo,
    booked: [],
    ...overrides,
  });
}

describe("generateSlots", () => {
  it("découpe une plage en créneaux de la durée du service", () => {
    expect(slots()).toEqual([
      "2027-01-04T09:00:00+01:00",
      "2027-01-04T09:30:00+01:00",
      "2027-01-04T10:00:00+01:00",
    ]);
  });

  it("refuse un créneau qui dépasserait la fin de la plage", () => {
    expect(slots({ durationMinutes: 60 })).toEqual(["2027-01-04T09:00:00+01:00"]);
  });

  it("ignore les plages des autres jours et trie les créneaux", () => {
    const result = slots({
      availabilities: [
        { dayOfWeek: 1, startMinutes: 840, endMinutes: 870 },
        { dayOfWeek: 2, startMinutes: 540, endMinutes: 600 },
        { dayOfWeek: 1, startMinutes: 480, endMinutes: 510 },
      ],
    });

    expect(result).toEqual(["2027-01-04T08:00:00+01:00", "2027-01-04T14:00:00+01:00"]);
  });

  it("utilise le décalage d'été", () => {
    const result = slots({
      date: Temporal.PlainDate.from("2027-07-05"),
      availabilities: [{ dayOfWeek: 1, startMinutes: 540, endMinutes: 570 }],
    });

    expect(result).toEqual(["2027-07-05T09:00:00+02:00"]);
  });

  it("saute les heures qui n'existent pas au passage à l'heure d'été", () => {
    const result = slots({
      date: Temporal.PlainDate.from("2027-03-28"),
      availabilities: [{ dayOfWeek: 7, startMinutes: 60, endMinutes: 240 }],
    });

    expect(result).toEqual([
      "2027-03-28T01:00:00+01:00",
      "2027-03-28T01:30:00+01:00",
      "2027-03-28T03:00:00+02:00",
      "2027-03-28T03:30:00+02:00",
    ]);
  });

  it("respecte le fuseau du médecin", () => {
    const result = slots({
      timeZone: "America/New_York",
      availabilities: [{ dayOfWeek: 1, startMinutes: 540, endMinutes: 570 }],
    });

    expect(result).toEqual(["2027-01-04T09:00:00-05:00"]);
  });

  it("exclut les créneaux déjà passés", () => {
    const result = slots({ now: Temporal.Instant.from("2027-01-04T08:15:00Z") });

    expect(result).toEqual(["2027-01-04T09:30:00+01:00", "2027-01-04T10:00:00+01:00"]);
  });

  it("exclut un créneau déjà réservé, mais garde ses voisins qui le touchent", () => {
    const booked = [period("2027-01-04T09:30:00+01:00", "2027-01-04T10:00:00+01:00")];

    expect(slots({ booked })).toEqual(["2027-01-04T09:00:00+01:00", "2027-01-04T10:00:00+01:00"]);
  });

  it("exclut tous les créneaux qui chevauchent un rendez-vous", () => {
    const booked = [period("2027-01-04T09:15:00+01:00", "2027-01-04T09:45:00+01:00")];

    expect(slots({ booked })).toEqual(["2027-01-04T10:00:00+01:00"]);
  });
});

function period(start: string, end: string) {
  return { startsAt: Temporal.Instant.from(start), endsAt: Temporal.Instant.from(end) };
}

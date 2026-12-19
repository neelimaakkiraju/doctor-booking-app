import { describe, it, expect } from "vitest";
import {
  Appointment,
  SLOT_TIMES,
  availableSlots,
  findConflict,
  formatTime,
  fromDateKey,
  monthGrid,
  parseStored,
  sampleAppointments,
  toDateKey,
  validateAppointment,
} from "./appointments";

const appt = (over: Partial<Appointment> = {}): Appointment => ({
  id: "a1",
  date: "2030-05-10",
  time: "10:00",
  patientName: "Asha Rao",
  reason: "",
  doctorId: "smith",
  ...over,
});

describe("monthGrid", () => {
  it("puts the 1st under its real weekday (Dec 2026 starts on a Tuesday)", () => {
    const grid = monthGrid(new Date(2026, 11, 15));
    const first = grid.findIndex((d) => toDateKey(d) === "2026-12-01");
    expect(first % 7).toBe(2); // Sun=0, Mon=1, Tue=2
    expect(grid.length % 7).toBe(0);
  });

  it("pads with days from the neighbouring months", () => {
    const grid = monthGrid(new Date(2026, 11, 1));
    expect(toDateKey(grid[0])).toBe("2026-11-29");
    expect(toDateKey(grid[grid.length - 1])).toBe("2027-01-02");
  });

  it("needs no padding when the month starts on Sunday (Feb 2026)", () => {
    const grid = monthGrid(new Date(2026, 1, 10));
    expect(toDateKey(grid[0])).toBe("2026-02-01");
    expect(grid).toHaveLength(28);
  });
});

describe("parseStored", () => {
  it("returns [] for missing, corrupt, or non-array data", () => {
    expect(parseStored(null)).toEqual([]);
    expect(parseStored("{nope")).toEqual([]);
    expect(parseStored('{"a":1}')).toEqual([]);
  });

  it("migrates legacy ISO-timestamp dates to local calendar days", () => {
    const local = new Date(2030, 4, 10); // local midnight → UTC instant in the legacy format
    const legacy = [{ id: "x", date: local.toISOString(), time: "09:30", patientName: "Old Entry", reason: "r" }];
    const [migrated] = parseStored(JSON.stringify(legacy));
    expect(migrated.date).toBe("2030-05-10");
    expect(migrated.doctorId).toBeUndefined();
  });

  it("drops malformed entries but keeps valid ones", () => {
    const raw = JSON.stringify([
      appt(),
      { id: "bad1", date: "2030-05-10", time: "25:99", patientName: "x" },
      { id: "bad2", date: "not a date", time: "10:00", patientName: "x" },
      { id: "bad3", date: "2030-05-10", time: "10:00", patientName: "   " },
      null,
    ]);
    expect(parseStored(raw)).toHaveLength(1);
  });
});

describe("slots and conflicts", () => {
  const now = new Date(2030, 4, 10, 12, 0);

  it("generates 30-minute slots from 09:00 to 16:30", () => {
    expect(SLOT_TIMES[0]).toBe("09:00");
    expect(SLOT_TIMES[SLOT_TIMES.length - 1]).toBe("16:30");
    expect(SLOT_TIMES).toHaveLength(16);
  });

  it("hides slots that have already passed today", () => {
    const slots = availableSlots({ appointments: [], date: "2030-05-10", doctorId: "smith", now });
    expect(slots).not.toContain("11:30");
    expect(slots).not.toContain("12:00");
    expect(slots[0]).toBe("12:30");
  });

  it("offers every slot on a future day", () => {
    expect(availableSlots({ appointments: [], date: "2030-05-11", doctorId: "smith", now })).toHaveLength(16);
  });

  it("removes a booked slot for that doctor only", () => {
    const booked = [appt({ date: "2030-05-11", time: "10:00" })];
    const forSmith = availableSlots({ appointments: booked, date: "2030-05-11", doctorId: "smith", now });
    const forLee = availableSlots({ appointments: booked, date: "2030-05-11", doctorId: "lee", now });
    expect(forSmith).not.toContain("10:00");
    expect(forLee).toContain("10:00");
  });

  it("lets an appointment keep its own slot while editing", () => {
    const mine = appt({ date: "2030-05-11", time: "10:00" });
    expect(findConflict([mine], mine, mine.id)).toBeUndefined();
    expect(findConflict([mine], mine)).toBeDefined();
  });
});

describe("validateAppointment", () => {
  const now = new Date(2030, 4, 10, 12, 0);
  const valid = { date: "2030-05-12", time: "10:00", patientName: "Asha", reason: "", doctorId: "smith" };

  it("accepts a valid booking", () => {
    expect(validateAppointment(valid, { appointments: [], now })).toEqual({});
  });

  it("requires doctor, time and patient name", () => {
    const errors = validateAppointment({ ...valid, doctorId: "", time: "", patientName: " " }, { appointments: [], now });
    expect(Object.keys(errors).sort()).toEqual(["doctorId", "patientName", "time"]);
  });

  it("rejects past dates and past times today", () => {
    expect(validateAppointment({ ...valid, date: "2030-05-09" }, { appointments: [], now }).date).toMatch(/future/);
    expect(validateAppointment({ ...valid, date: "2030-05-10", time: "09:00" }, { appointments: [], now }).time).toMatch(/passed/);
  });

  it("rejects double-booking the same doctor", () => {
    const taken = [appt({ id: "other", date: "2030-05-12", time: "10:00" })];
    expect(validateAppointment(valid, { appointments: taken, now }).time).toMatch(/already booked/);
    expect(validateAppointment({ ...valid, doctorId: "lee" }, { appointments: taken, now })).toEqual({});
  });
});

describe("editing existing appointments", () => {
  const now = new Date(2030, 4, 10, 12, 0);
  const past = { date: "2030-05-01", time: "09:00", patientName: "Asha", reason: "", doctorId: "smith" };

  it("lets you fix a past appointment's details without moving it", () => {
    const errors = validateAppointment({ ...past, patientName: "Asha Rao" }, { appointments: [], now, ignoreId: "a1", keepSlot: past });
    expect(errors).toEqual({});
  });

  it("still validates once the slot is changed", () => {
    const errors = validateAppointment({ ...past, time: "09:30" }, { appointments: [], now, ignoreId: "a1", keepSlot: past });
    expect(errors.date).toMatch(/future/);
  });
});

describe("helpers", () => {
  it("formats times in 12-hour form", () => {
    expect(formatTime("09:30")).toBe("9:30 AM");
    expect(formatTime("16:00")).toBe("4:00 PM");
  });

  it("round-trips date keys without timezone drift", () => {
    expect(toDateKey(fromDateKey("2030-01-01"))).toBe("2030-01-01");
  });

  it("builds sample data that respects its own rules", () => {
    const today = new Date(2030, 4, 10);
    const samples = sampleAppointments(today);
    samples.forEach((s) => expect(findConflict(samples, s, s.id)).toBeUndefined());
    expect(samples.some((s) => s.date === "2030-05-10")).toBe(true);
  });
});

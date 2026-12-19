import {
  addDays,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  startOfMonth,
  startOfWeek,
} from "date-fns";

export type Doctor = { id: string; name: string; specialty: string };

export type Appointment = {
  id: string;
  /** Local calendar date as yyyy-MM-dd (never a UTC timestamp, so it can't drift a day). */
  date: string;
  /** 24h HH:mm */
  time: string;
  patientName: string;
  reason: string;
  /** Optional so appointments saved by earlier versions keep working. */
  doctorId?: string;
};

export type AppointmentInput = Omit<Appointment, "id">;

export type FormErrors = Partial<
  Record<"doctorId" | "date" | "time" | "patientName", string>
>;

export const STORAGE_KEY = "doctor-appointments";

export const DOCTORS: Doctor[] = [
  { id: "smith", name: "Dr. Smith", specialty: "General Physician" },
  { id: "johnson", name: "Dr. Johnson", specialty: "Cardiology" },
  { id: "williams", name: "Dr. Williams", specialty: "Neurology" },
  { id: "lee", name: "Dr. Lee", specialty: "Pediatrics" },
];

export function doctorById(id?: string): Doctor | undefined {
  return DOCTORS.find((d) => d.id === id);
}

function buildSlots(startHour: number, endHour: number, stepMinutes: number) {
  const slots: string[] = [];
  for (let m = startHour * 60; m < endHour * 60; m += stepMinutes) {
    slots.push(
      `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`
    );
  }
  return slots;
}

/** 30-minute slots from 09:00 to 16:30. */
export const SLOT_TIMES = buildSlots(9, 17, 30);

export const toDateKey = (date: Date) => format(date, "yyyy-MM-dd");

export function fromDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function formatTime(time: string): string {
  const [h, m] = time.split(":").map(Number);
  return format(new Date(2000, 0, 1, h, m), "h:mm a");
}

/**
 * Every cell of the month view, padded with the neighbouring months' days so that each date
 * sits under its correct weekday column (weeks start on Sunday).
 */
export function monthGrid(month: Date): Date[] {
  return eachDayOfInterval({
    start: startOfWeek(startOfMonth(month)),
    end: endOfWeek(endOfMonth(month)),
  });
}

export function compareAppointments(a: Appointment, b: Appointment) {
  return a.date === b.date ? a.time.localeCompare(b.time) : a.date.localeCompare(b.date);
}

const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

/**
 * Reads whatever is in localStorage defensively. Accepts the legacy shape (ISO timestamps for
 * `date`) and silently drops anything malformed instead of crashing the page.
 */
export function parseStored(raw: string | null): Appointment[] {
  if (!raw) return [];
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(data)) return [];

  const result: Appointment[] = [];
  for (const item of data) {
    if (!item || typeof item !== "object") continue;
    const a = item as Record<string, unknown>;
    if (typeof a.id !== "string" || typeof a.patientName !== "string" || !a.patientName.trim()) continue;
    if (typeof a.time !== "string" || !TIME_RE.test(a.time)) continue;
    if (typeof a.date !== "string") continue;

    let date = a.date;
    if (!DATE_KEY_RE.test(date)) {
      const parsed = new Date(date);
      if (Number.isNaN(parsed.getTime())) continue;
      date = toDateKey(parsed); // legacy ISO timestamp → local calendar day
    }
    result.push({
      id: a.id,
      date,
      time: a.time,
      patientName: a.patientName.trim(),
      reason: typeof a.reason === "string" ? a.reason : "",
      doctorId: typeof a.doctorId === "string" ? a.doctorId : undefined,
    });
  }
  return result;
}

export function isPastSlot(date: string, time: string, now: Date): boolean {
  const [h, m] = time.split(":").map(Number);
  const d = fromDateKey(date);
  d.setHours(h, m, 0, 0);
  return d.getTime() <= now.getTime();
}

export function isPastDate(date: string, now: Date): boolean {
  return date < toDateKey(now);
}

export function findConflict(
  appointments: Appointment[],
  slot: { date: string; time: string; doctorId?: string },
  ignoreId?: string
): Appointment | undefined {
  return appointments.find(
    (a) =>
      a.id !== ignoreId &&
      a.date === slot.date &&
      a.time === slot.time &&
      a.doctorId === slot.doctorId
  );
}

/** Slots that are in the future and not already taken for this doctor. */
export function availableSlots(opts: {
  appointments: Appointment[];
  date: string;
  doctorId?: string;
  now: Date;
  ignoreId?: string;
}): string[] {
  const { appointments, date, doctorId, now, ignoreId } = opts;
  return SLOT_TIMES.filter(
    (time) =>
      !isPastSlot(date, time, now) &&
      !findConflict(appointments, { date, time, doctorId }, ignoreId)
  );
}

export function validateAppointment(
  input: AppointmentInput,
  ctx: {
    appointments: Appointment[];
    now: Date;
    ignoreId?: string;
    /** The slot an existing appointment already holds: unchanged slots skip the past/conflict checks. */
    keepSlot?: { date: string; time: string; doctorId?: string };
  }
): FormErrors {
  const unchangedSlot =
    !!ctx.keepSlot &&
    ctx.keepSlot.date === input.date &&
    ctx.keepSlot.time === input.time &&
    ctx.keepSlot.doctorId === input.doctorId;
  const errors: FormErrors = {};
  if (!input.doctorId || !doctorById(input.doctorId)) errors.doctorId = "Choose a doctor.";
  if (!DATE_KEY_RE.test(input.date)) errors.date = "Choose a date.";
  else if (!unchangedSlot && isPastDate(input.date, ctx.now)) errors.date = "Choose today or a future date.";

  if (!input.time) errors.time = "Choose a time slot.";
  else if (!errors.date && !unchangedSlot) {
    if (isPastSlot(input.date, input.time, ctx.now)) errors.time = "That time has already passed.";
    else if (findConflict(ctx.appointments, input, ctx.ignoreId)) {
      errors.time = "That slot is already booked for this doctor.";
    }
  }
  if (!input.patientName.trim()) errors.patientName = "Enter the patient's name.";
  else if (input.patientName.trim().length > 80) errors.patientName = "Keep the name under 80 characters.";
  return errors;
}

export function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return Math.random().toString(36).slice(2, 11);
}

/** A handful of realistic appointments relative to `today`, for trying the app out. */
export function sampleAppointments(today: Date): Appointment[] {
  const at = (offset: number) => toDateKey(addDays(today, offset));
  const rows: [number, string, string, string, string][] = [
    [0, "15:00", "smith", "Asha Rao", "Seasonal flu symptoms"],
    [0, "16:00", "johnson", "Vikram Shah", "Blood pressure check"],
    [1, "10:00", "lee", "Meera Nair (age 6)", "Routine vaccination"],
    [2, "11:30", "williams", "Rohan Gupta", "Recurring migraines"],
    [3, "09:30", "smith", "Priya Menon", "Annual health check-up"],
    [5, "14:00", "johnson", "Arjun Reddy", "ECG follow-up"],
  ];
  return rows.map(([offset, time, doctorId, patientName, reason], i) => ({
    id: `sample-${i + 1}`,
    date: at(offset),
    time,
    doctorId,
    patientName,
    reason,
  }));
}

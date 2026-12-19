import { Appointment, STORAGE_KEY, compareAppointments, parseStored } from "./appointments";

// A tiny external store over localStorage, consumed with useSyncExternalStore. That gives us
// hydration-safe reads, no "setState in effect", and live sync between browser tabs.

const EMPTY: Appointment[] = [];
const listeners = new Set<() => void>();

let cachedRaw: string | null | undefined;
let cached: Appointment[] = EMPTY;

function read(): Appointment[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    /* storage blocked (private mode) — behave as empty */
  }
  if (raw === cachedRaw) return cached; // stable reference until the data actually changes
  cachedRaw = raw;
  cached = parseStored(raw).sort(compareAppointments);
  return cached;
}

function write(next: Appointment[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* quota / blocked: keep the in-memory view consistent for this session */
    cachedRaw = undefined;
    cached = [...next].sort(compareAppointments);
  }
  listeners.forEach((l) => l());
}

export const appointmentStore = {
  getSnapshot: read,
  getServerSnapshot: () => EMPTY,
  subscribe(listener: () => void) {
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY || e.key === null) listener();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  },
  add(appointment: Appointment) {
    write([...read(), appointment]);
  },
  update(appointment: Appointment) {
    write(read().map((a) => (a.id === appointment.id ? appointment : a)));
  },
  remove(id: string) {
    write(read().filter((a) => a.id !== id));
  },
  replaceAll(next: Appointment[]) {
    write(next);
  },
};

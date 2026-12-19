"use client";

import { format } from "date-fns";
import toast from "react-hot-toast";
import { useAppointments } from "@/hooks/useAppointments";
import { useHydrated } from "@/hooks/useHydrated";
import { doctorById, formatTime, fromDateKey, isPastSlot, sampleAppointments } from "@/lib/appointments";

export default function UpcomingAppointments() {
  const hydrated = useHydrated();
  const { appointments, replaceAll } = useAppointments();
  const now = new Date();
  const upcoming = appointments.filter((a) => !isPastSlot(a.date, a.time, now)).slice(0, 5);

  const loadSamples = () => {
    replaceAll([...appointments, ...sampleAppointments(new Date())]);
    toast.success("Added sample appointments");
  };

  return (
    <section aria-labelledby="upcoming" className="space-y-3 rounded-2xl border border-slate-200/70 bg-white/90 p-5 shadow-sm">
      <h3 id="upcoming" className="text-lg font-semibold text-slate-900">Upcoming</h3>
      {!hydrated ? (
        <div className="h-24 animate-pulse rounded-lg bg-slate-100" aria-hidden="true" />
      ) : upcoming.length === 0 ? (
        <div className="space-y-3 text-sm text-slate-600">
          <p>Nothing scheduled. Pick a date on the calendar to book your first appointment.</p>
          {appointments.length === 0 && (
            <button
              type="button"
              onClick={loadSamples}
              className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100"
            >
              Load sample appointments
            </button>
          )}
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {upcoming.map((a) => (
            <li key={a.id} className="py-2.5">
              <p className="text-sm font-semibold text-slate-900">{a.patientName}</p>
              <p className="text-xs text-slate-500">
                {format(fromDateKey(a.date), "EEE, MMM d")} · {formatTime(a.time)} · {doctorById(a.doctorId)?.name ?? "Unassigned"}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

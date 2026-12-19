"use client";

import Link from "next/link";
import { addDays, format } from "date-fns";
import { CalendarCheck, CalendarRange, Clock3, Stethoscope } from "lucide-react";
import toast from "react-hot-toast";
import { useAppointments } from "@/hooks/useAppointments";
import { useHydrated } from "@/hooks/useHydrated";
import {
  DOCTORS,
  availableSlots,
  doctorById,
  formatTime,
  fromDateKey,
  isPastSlot,
  sampleAppointments,
  toDateKey,
} from "@/lib/appointments";

function Stat({ label, value, hint, icon: Icon, tone }: { label: string; value: string | number; hint: string; icon: typeof CalendarCheck; tone: string }) {
  return (
    <div className="rounded-3xl border border-slate-200/70 bg-white p-5 shadow-soft">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">{value}</p>
        </div>
        <div className={`rounded-lg p-3 ${tone}`}><Icon className="h-6 w-6" aria-hidden="true" /></div>
      </div>
      <p className="mt-2 text-sm text-slate-500">{hint}</p>
    </div>
  );
}

export default function Dashboard() {
  const hydrated = useHydrated();
  const { appointments, replaceAll } = useAppointments();

  if (!hydrated) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <div className="h-64 animate-pulse rounded-xl bg-slate-100" role="status" aria-label="Loading dashboard" />
      </div>
    );
  }

  const now = new Date();
  const todayKey = toDateKey(now);
  const todays = appointments.filter((a) => a.date === todayKey);
  const upcoming = appointments.filter((a) => !isPastSlot(a.date, a.time, now));
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(now, i);
    const key = toDateKey(d);
    return { key, label: i === 0 ? "Today" : format(d, "EEE d"), count: appointments.filter((a) => a.date === key).length };
  });
  const weekTotal = days.reduce((s, d) => s + d.count, 0);
  const maxDay = Math.max(1, ...days.map((d) => d.count));
  const openToday = DOCTORS.reduce((s, d) => s + availableSlots({ appointments, date: todayKey, doctorId: d.id, now }).length, 0);
  const byDoctor = DOCTORS.map((d) => ({ ...d, count: upcoming.filter((a) => a.doctorId === d.id).length }));
  const unassigned = upcoming.filter((a) => !doctorById(a.doctorId)).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">Overview</p>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500">Live numbers from the appointments saved in this browser.</p>
        </div>
        <Link href="/#book" className="rounded-full bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow hover:bg-brand-700">
          Book appointment
        </Link>
      </div>

      {appointments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-lg font-semibold text-slate-900">No appointments yet</p>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">Book one from the calendar, or load a few samples to see how the dashboard looks.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link href="/#book" className="rounded-full bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">Open calendar</Link>
            <button
              type="button"
              onClick={() => { replaceAll(sampleAppointments(new Date())); toast.success("Added sample appointments"); }}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Load sample appointments
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Today" value={todays.length} hint={todays.length === 1 ? "appointment" : "appointments"} icon={CalendarCheck} tone="bg-emerald-50 text-emerald-600" />
            <Stat label="Next 7 days" value={weekTotal} hint="including today" icon={CalendarRange} tone="bg-brand-50 text-brand-600" />
            <Stat label="Upcoming" value={upcoming.length} hint="all future bookings" icon={Stethoscope} tone="bg-accent-50 text-accent-600" />
            <Stat label="Open slots today" value={openToday} hint={`across ${DOCTORS.length} doctors`} icon={Clock3} tone="bg-amber-50 text-amber-600" />
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <section aria-labelledby="schedule" className="rounded-3xl border border-slate-200/70 bg-white p-6 shadow-soft lg:col-span-2">
              <h2 id="schedule" className="mb-4 text-lg font-semibold text-slate-900">Today&apos;s schedule</h2>
              {todays.length === 0 ? (
                <p className="text-sm text-slate-500">Nothing booked for today.</p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {todays.map((a) => (
                    <li key={a.id} className="flex items-center gap-4 py-3">
                      <p className="w-20 text-sm font-semibold text-brand-700">{formatTime(a.time)}</p>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{a.patientName}</p>
                        <p className="text-xs text-slate-500">{doctorById(a.doctorId)?.name ?? "Unassigned"}{a.reason ? ` · ${a.reason}` : ""}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section aria-labelledby="by-doctor" className="rounded-3xl border border-slate-200/70 bg-white p-6 shadow-soft">
              <h2 id="by-doctor" className="mb-4 text-lg font-semibold text-slate-900">Upcoming by doctor</h2>
              <ul className="space-y-3">
                {byDoctor.map((d) => (
                  <li key={d.id} className="flex items-center justify-between text-sm">
                    <span><span className="font-medium text-slate-800">{d.name}</span> <span className="text-slate-500">· {d.specialty}</span></span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-700">{d.count}</span>
                  </li>
                ))}
                {unassigned > 0 && (
                  <li className="flex items-center justify-between text-sm text-slate-500"><span>Unassigned</span><span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold">{unassigned}</span></li>
                )}
              </ul>
            </section>
          </div>

          <section aria-labelledby="week" className="rounded-3xl border border-slate-200/70 bg-white p-6 shadow-soft">
            <h2 id="week" className="mb-4 text-lg font-semibold text-slate-900">The next 7 days</h2>
            <ul className="space-y-2">
              {days.map((d) => (
                <li key={d.key} className="flex items-center gap-3 text-sm">
                  <span className="w-14 text-slate-600">{d.label}</span>
                  <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-brand-500" style={{ width: `${(d.count / maxDay) * 100}%` }} />
                  </div>
                  <span className="w-6 text-right font-semibold text-slate-800">{d.count}<span className="sr-only"> appointments on {format(fromDateKey(d.key), "EEEE")}</span></span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}

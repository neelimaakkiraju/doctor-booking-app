"use client";

import { CalendarCheck, CalendarRange, Clock3 } from "lucide-react";
import { useAppointments } from "@/hooks/useAppointments";
import { useHydrated } from "@/hooks/useHydrated";
import { DOCTORS, availableSlots, toDateKey } from "@/lib/appointments";
import { addDays } from "date-fns";

export default function LiveStats() {
  const hydrated = useHydrated();
  const { appointments } = useAppointments();

  const now = new Date();
  const todayKey = toDateKey(now);
  const weekEnd = toDateKey(addDays(now, 6));
  const today = appointments.filter((a) => a.date === todayKey).length;
  const week = appointments.filter((a) => a.date >= todayKey && a.date <= weekEnd).length;
  const openToday = DOCTORS.reduce(
    (sum, d) => sum + availableSlots({ appointments, date: todayKey, doctorId: d.id, now }).length,
    0
  );

  const items = [
    { title: "Today", value: today, note: "appointments", icon: CalendarCheck, tone: "bg-emerald-50 text-emerald-700" },
    { title: "Next 7 days", value: week, note: "appointments", icon: CalendarRange, tone: "bg-blue-50 text-blue-700" },
    { title: "Open slots today", value: openToday, note: `across ${DOCTORS.length} doctors`, icon: Clock3, tone: "bg-indigo-50 text-indigo-700" },
  ];

  return (
    <div className="grid w-full gap-3 sm:grid-cols-3">
      {items.map((item) => (
        <div key={item.title} className="rounded-xl border border-slate-200/70 bg-white px-4 py-3 shadow-sm">
          <div className={`mb-3 inline-flex items-center justify-center rounded-lg p-2 ${item.tone}`}>
            <item.icon className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="text-sm text-slate-500">{item.title}</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">{hydrated ? item.value : "–"}</p>
          <p className="text-xs text-slate-500">{item.note}</p>
        </div>
      ))}
    </div>
  );
}

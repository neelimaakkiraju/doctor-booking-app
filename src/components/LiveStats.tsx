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
    { title: "Next 7 days", value: week, note: "appointments", icon: CalendarRange, tone: "bg-brand-50 text-brand-700" },
    { title: "Open slots today", value: openToday, note: `across ${DOCTORS.length} doctors`, icon: Clock3, tone: "bg-accent-50 text-accent-700" },
  ];

  return (
    <div className="grid w-full grid-cols-3 gap-2 sm:gap-3">
      {items.map((item, i) => (
        <div
          key={item.title}
          style={{ animationDelay: `${120 + i * 70}ms` }}
          className="animate-fade-up rounded-2xl border border-white bg-white/85 px-4 py-4 shadow-soft backdrop-blur transition duration-300 hover:-translate-y-1 hover:shadow-lift max-sm:px-3 max-sm:py-3"
        >
          <div className={`mb-3 hidden items-center sm:inline-flex justify-center rounded-xl p-2 ${item.tone}`}>
            <item.icon className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="text-xs text-slate-500 sm:text-sm">{item.title}</p>
          <p className="mt-1 font-[family-name:var(--font-jakarta)] text-2xl font-extrabold tracking-tight sm:text-3xl text-slate-900">{hydrated ? item.value : "–"}</p>
          <p className="hidden text-xs text-slate-500 sm:block">{item.note}</p>
        </div>
      ))}
    </div>
  );
}

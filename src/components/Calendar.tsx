"use client";

import { KeyboardEvent, useEffect, useMemo, useRef, useState } from "react";
import { addDays, addMonths, format, isSameDay, isSameMonth, startOfMonth, subMonths } from "date-fns";
import { CalendarPlus, ChevronLeft, ChevronRight, Pencil, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import AppointmentDialog from "./AppointmentDialog";
import { useAppointments } from "@/hooks/useAppointments";
import { useHydrated } from "@/hooks/useHydrated";
import {
  Appointment,
  AppointmentInput,
  doctorById,
  formatTime,
  fromDateKey,
  isPastDate,
  monthGrid,
  newId,
  toDateKey,
} from "@/lib/appointments";

type DialogState =
  | { mode: "create"; initial: AppointmentInput }
  | { mode: "edit"; initial: AppointmentInput & { id: string } }
  | null;

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function CalendarSkeleton() {
  return (
    <div role="status" aria-label="Loading calendar" className="h-[28rem] animate-pulse rounded-xl bg-slate-100" />
  );
}

export default function Calendar() {
  // Everything below depends on "today", which differs between the build and the browser.
  const hydrated = useHydrated();
  return hydrated ? <CalendarView /> : <CalendarSkeleton />;
}

function CalendarView() {
  const { appointments, add, update, remove } = useAppointments();
  const today = new Date();
  const todayKey = toDateKey(today);

  const [viewMonth, setViewMonth] = useState(() => startOfMonth(new Date()));
  const [selectedKey, setSelectedKey] = useState(todayKey);
  const [dialog, setDialog] = useState<DialogState>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const pendingFocus = useRef<string | null>(null);

  const grid = useMemo(() => monthGrid(viewMonth), [viewMonth]);
  const byDate = useMemo(() => {
    const map = new Map<string, Appointment[]>();
    appointments.forEach((a) => map.set(a.date, [...(map.get(a.date) ?? []), a]));
    return map;
  }, [appointments]);

  const selectedDate = fromDateKey(selectedKey);
  const dayAppointments = byDate.get(selectedKey) ?? [];
  const selectedIsPast = isPastDate(selectedKey, today);
  // Roving tabindex: one tab stop for the whole grid.
  const tabKey = grid.some((d) => toDateKey(d) === selectedKey) ? selectedKey : toDateKey(viewMonth);

  useEffect(() => {
    if (!pendingFocus.current) return;
    gridRef.current?.querySelector<HTMLElement>(`[data-date="${pendingFocus.current}"]`)?.focus();
    pendingFocus.current = null;
  }, [viewMonth, selectedKey]);

  const select = (date: Date) => {
    setSelectedKey(toDateKey(date));
    if (!isSameMonth(date, viewMonth)) setViewMonth(startOfMonth(date));
  };

  const goToMonth = (date: Date) => {
    setViewMonth(startOfMonth(date));
  };

  const goToday = () => {
    setViewMonth(startOfMonth(today));
    setSelectedKey(todayKey);
  };

  const onGridKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const key = (e.target as HTMLElement).dataset.date;
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!key || !step) return;
    e.preventDefault();
    const target = addDays(fromDateKey(key), step);
    pendingFocus.current = toDateKey(target);
    select(target);
  };

  const openCreate = () =>
    setDialog({
      mode: "create",
      initial: { date: selectedKey, time: "", patientName: "", reason: "", doctorId: "" },
    });

  const save = (values: AppointmentInput, id?: string) => {
    if (id) {
      update({ id, ...values });
      toast.success("Appointment updated");
    } else {
      add({ id: newId(), ...values });
      toast.success(`Booked for ${format(fromDateKey(values.date), "MMM d")} at ${formatTime(values.time)}`);
    }
    setSelectedKey(values.date);
    if (!isSameMonth(fromDateKey(values.date), viewMonth)) setViewMonth(startOfMonth(fromDateKey(values.date)));
    setDialog(null);
  };

  const del = (a: Appointment) => {
    remove(a.id);
    toast(
      (t) => (
        <span className="flex items-center gap-4 text-sm">
          Appointment deleted
          <button
            type="button"
            className="font-semibold text-brand-300 hover:text-brand-200"
            onClick={() => {
              add(a);
              toast.dismiss(t.id);
            }}
          >
            Undo
          </button>
        </span>
      ),
      { duration: 6000 }
    );
  };

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-soft">
        <div className="flex items-center justify-between gap-2 bg-gradient-to-r from-brand-600 to-brand-700 px-4 py-3">
          <h3 className="text-xl font-semibold tracking-tight text-white" aria-live="polite">
            {format(viewMonth, "MMMM yyyy")}
          </h3>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={goToday}
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-white/90 hover:bg-white/10"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => goToMonth(subMonths(viewMonth, 1))}
              aria-label="Previous month"
              className="rounded-lg p-1.5 text-white/90 hover:bg-white/10"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => goToMonth(addMonths(viewMonth, 1))}
              aria-label="Next month"
              className="rounded-lg p-1.5 text-white/90 hover:bg-white/10"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="p-3">
          <div className="mb-2 grid grid-cols-7 gap-1 sm:gap-2" aria-hidden="true">
            {WEEKDAYS.map((d) => (
              <div key={d} className="text-center text-xs font-medium text-slate-500">{d}</div>
            ))}
          </div>
          <div
            ref={gridRef}
            role="group"
            aria-label={`Choose a date in ${format(viewMonth, "MMMM yyyy")}. Use arrow keys to move between days.`}
            onKeyDown={onGridKeyDown}
            className="grid grid-cols-7 gap-1 sm:gap-2"
          >
            {grid.map((day) => {
              const key = toDateKey(day);
              const items = byDate.get(key) ?? [];
              const inMonth = isSameMonth(day, viewMonth);
              const isSelected = key === selectedKey;
              const isToday = isSameDay(day, today);
              const label = `${format(day, "EEEE, MMMM d")}${isToday ? ", today" : ""}${
                items.length ? `, ${items.length} appointment${items.length > 1 ? "s" : ""}` : ""
              }`;
              return (
                <button
                  key={key}
                  type="button"
                  data-date={key}
                  tabIndex={key === tabKey ? 0 : -1}
                  aria-label={label}
                  aria-pressed={isSelected}
                  aria-current={isToday ? "date" : undefined}
                  onClick={() => select(day)}
                  className={`relative flex aspect-square min-h-11 flex-col items-center rounded-lg p-1 text-left transition sm:items-stretch sm:p-1.5 ${
                    isSelected
                      ? "bg-brand-50 ring-2 ring-brand-500"
                      : isToday
                        ? "bg-emerald-50 ring-2 ring-emerald-500"
                        : "bg-white hover:bg-slate-50 hover:ring-1 hover:ring-slate-200"
                  } ${inMonth ? "text-slate-800" : "text-slate-400"}`}
                >
                  <span className={`text-sm font-semibold sm:text-base ${isToday ? "text-emerald-700" : ""}`}>
                    {format(day, "d")}
                  </span>
                  {items.length > 0 && (
                    <>
                      <span className="mt-auto flex gap-0.5 sm:hidden" aria-hidden="true">
                        {items.slice(0, 3).map((a) => (
                          <span key={a.id} className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                        ))}
                      </span>
                      <span className="mt-0.5 hidden flex-1 space-y-0.5 overflow-hidden sm:block" aria-hidden="true">
                        {items.slice(0, 2).map((a) => (
                          <span key={a.id} className="block truncate rounded bg-brand-50 px-1 py-0.5 text-[10px] text-brand-700">
                            {formatTime(a.time)}
                          </span>
                        ))}
                        {items.length > 2 && (
                          <span className="block rounded bg-slate-100 px-1 py-0.5 text-[10px] text-slate-500">
                            +{items.length - 2} more
                          </span>
                        )}
                      </span>
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <section aria-labelledby="day-heading" className="rounded-3xl border border-slate-200 bg-white p-4 shadow-soft sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 id="day-heading" className="text-lg font-semibold text-slate-900">
              {format(selectedDate, "EEEE, MMMM d, yyyy")}
            </h3>
            <p className="text-sm text-slate-500" aria-live="polite">
              {dayAppointments.length === 0
                ? "No appointments"
                : `${dayAppointments.length} appointment${dayAppointments.length > 1 ? "s" : ""}`}
            </p>
          </div>
          <button
            type="button"
            onClick={openCreate}
            disabled={selectedIsPast}
            title={selectedIsPast ? "Appointments can't be booked in the past" : undefined}
            className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
            Book appointment
          </button>
        </div>

        {dayAppointments.length > 0 && (
          <ul className="mt-4 divide-y divide-slate-100">
            {dayAppointments.map((a) => {
              const doctor = doctorById(a.doctorId);
              return (
                <li key={a.id} className="flex items-start justify-between gap-3 py-3">
                  <div className="flex gap-4">
                    <p className="w-20 shrink-0 text-sm font-semibold text-brand-700">{formatTime(a.time)}</p>
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900">{a.patientName}</p>
                      <p className="text-sm text-slate-600">
                        {doctor ? `${doctor.name} · ${doctor.specialty}` : "Doctor not assigned"}
                      </p>
                      {a.reason && <p className="mt-0.5 text-sm text-slate-500">{a.reason}</p>}
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        setDialog({
                          mode: "edit",
                          initial: {
                            id: a.id,
                            date: a.date,
                            time: a.time,
                            patientName: a.patientName,
                            reason: a.reason,
                            doctorId: a.doctorId ?? "",
                          },
                        })
                      }
                      aria-label={`Edit appointment for ${a.patientName} at ${formatTime(a.time)}`}
                      className="rounded-lg p-2 text-brand-600 hover:bg-brand-50"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => del(a)}
                      aria-label={`Delete appointment for ${a.patientName} at ${formatTime(a.time)}`}
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {dialog && (
        <AppointmentDialog
          // A new key per open resets the form state.
          key={dialog.mode === "edit" ? dialog.initial.id : "new"}
          mode={dialog.mode}
          initial={dialog.initial}
          appointments={appointments}
          onClose={() => setDialog(null)}
          onSave={save}
        />
      )}
    </div>
  );
}

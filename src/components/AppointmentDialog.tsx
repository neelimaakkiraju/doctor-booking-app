"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import {
  Appointment,
  AppointmentInput,
  DOCTORS,
  FormErrors,
  availableSlots,
  formatTime,
  toDateKey,
  validateAppointment,
} from "@/lib/appointments";

type Props = {
  mode: "create" | "edit";
  initial: AppointmentInput & { id?: string };
  appointments: Appointment[];
  onClose: () => void;
  onSave: (values: AppointmentInput, id?: string) => void;
};

const fieldClass =
  "mt-1 block w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-900 shadow-sm transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 aria-[invalid=true]:border-red-500";

export default function AppointmentDialog({ mode, initial, appointments, onClose, onSave }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [values, setValues] = useState<AppointmentInput>({
    date: initial.date,
    time: initial.time,
    patientName: initial.patientName,
    reason: initial.reason,
    doctorId: initial.doctorId ?? "",
  });
  const [errors, setErrors] = useState<FormErrors>({});

  // Native <dialog> gives us a focus trap, Esc-to-close, inert background and focus restore.
  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    // The dialog unmounts before the browser's own focus-restore can run, so do it ourselves.
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (!el.open) el.showModal();
    return () => {
      if (el.open) el.close();
      if (opener?.isConnected) opener.focus();
    };
  }, []);

  const now = new Date();
  const todayKey = toDateKey(now);
  const keepSlot =
    mode === "edit" ? { date: initial.date, time: initial.time, doctorId: initial.doctorId } : undefined;

  const slotsFor = (v: AppointmentInput) =>
    availableSlots({ appointments, date: v.date, doctorId: v.doctorId, now, ignoreId: initial.id });

  const isOwnSlot = (v: AppointmentInput) =>
    !!keepSlot && keepSlot.date === v.date && keepSlot.time === v.time && keepSlot.doctorId === v.doctorId;

  const slots = slotsFor(values);
  const timeOptions =
    isOwnSlot(values) && !slots.includes(values.time) ? [...slots, values.time].sort() : slots;

  const change = (patch: Partial<AppointmentInput>) => {
    const next = { ...values, ...patch };
    // If the chosen time stopped being available (other doctor/date), clear it rather than silently keeping it.
    if (next.time && !slotsFor(next).includes(next.time) && !isOwnSlot(next)) next.time = "";
    setValues(next);
    setErrors((prev) => ({ ...prev, ...Object.fromEntries(Object.keys(patch).map((k) => [k, undefined])) }));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = validateAppointment(values, { appointments, now: new Date(), ignoreId: initial.id, keepSlot });
    setErrors(found);
    const first = (["doctorId", "date", "time", "patientName"] as const).find((k) => found[k]);
    if (first) {
      dialogRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    onSave({ ...values, patientName: values.patientName.trim(), reason: values.reason.trim() }, initial.id);
  };

  const err = (key: keyof FormErrors) =>
    errors[key] ? (
      <p id={`err-${key}`} className="mt-1 text-sm text-red-600">
        {errors[key]}
      </p>
    ) : null;
  const aria = (key: keyof FormErrors) => ({
    "aria-invalid": errors[key] ? (true as const) : undefined,
    "aria-describedby": errors[key] ? `err-${key}` : undefined,
  });

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="appt-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose(); // click on the backdrop
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl border border-slate-200 bg-white p-0 shadow-2xl backdrop:bg-slate-900/40 backdrop:backdrop-blur-sm"
    >
      <form onSubmit={submit} noValidate>
        <div className="flex items-center justify-between rounded-t-2xl bg-slate-900 px-6 py-4">
          <h2 id="appt-dialog-title" className="text-lg font-semibold text-white">
            {mode === "create" ? "Book appointment" : "Edit appointment"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg p-1.5 text-white/80 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          <div>
            <label htmlFor="appt-doctor" className="block text-sm font-medium text-slate-700">Doctor</label>
            <select
              id="appt-doctor"
              name="doctorId"
              value={values.doctorId}
              onChange={(e) => change({ doctorId: e.target.value })}
              className={fieldClass}
              {...aria("doctorId")}
            >
              <option value="">Select a doctor</option>
              {DOCTORS.map((d) => (
                <option key={d.id} value={d.id}>{d.name} — {d.specialty}</option>
              ))}
            </select>
            {err("doctorId")}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="appt-date" className="block text-sm font-medium text-slate-700">Date</label>
              <input
                id="appt-date"
                name="date"
                type="date"
                min={initial.date < todayKey ? initial.date : todayKey}
                value={values.date}
                onChange={(e) => change({ date: e.target.value })}
                className={fieldClass}
                {...aria("date")}
              />
              {err("date")}
            </div>
            <div>
              <label htmlFor="appt-time" className="block text-sm font-medium text-slate-700">Time</label>
              <select
                id="appt-time"
                name="time"
                value={values.time}
                onChange={(e) => change({ time: e.target.value })}
                className={fieldClass}
                {...aria("time")}
              >
                <option value="">Select a time</option>
                {timeOptions.map((t) => (
                  <option key={t} value={t}>{formatTime(t)}</option>
                ))}
              </select>
              {err("time")}
            </div>
          </div>
          {values.date && values.doctorId && timeOptions.length === 0 && (
            <p role="status" className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
              No free slots for this doctor on this day. Try another date or doctor.
            </p>
          )}

          <div>
            <label htmlFor="appt-patient" className="block text-sm font-medium text-slate-700">Patient name</label>
            <input
              id="appt-patient"
              name="patientName"
              type="text"
              autoComplete="name"
              value={values.patientName}
              onChange={(e) => change({ patientName: e.target.value })}
              placeholder="Full name"
              className={fieldClass}
              {...aria("patientName")}
            />
            {err("patientName")}
          </div>

          <div>
            <label htmlFor="appt-reason" className="block text-sm font-medium text-slate-700">
              Reason for visit <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <textarea
              id="appt-reason"
              name="reason"
              rows={3}
              value={values.reason}
              onChange={(e) => change({ reason: e.target.value })}
              placeholder="Brief description so the doctor has context"
              className={fieldClass}
            />
          </div>

          <p className="text-xs text-slate-500">Demo app: appointments are saved only in this browser.</p>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow hover:bg-brand-700"
            >
              {mode === "create" ? "Book appointment" : "Save changes"}
            </button>
          </div>
        </div>
      </form>
    </dialog>
  );
}

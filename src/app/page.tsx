import Calendar from "@/components/Calendar";
import LiveStats from "@/components/LiveStats";
import UpcomingAppointments from "@/components/UpcomingAppointments";
import { CalendarCheck, PhoneCall } from "lucide-react";

export default function Home() {
  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-200/60 bg-white/80 p-6 shadow-sm backdrop-blur-xl sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">Appointments</p>
            <h1 className="text-3xl font-bold leading-tight text-slate-900 sm:text-4xl">Book and manage visits with clarity</h1>
            <p className="max-w-2xl text-base text-slate-600">
              Choose a doctor and an open time slot, and the calendar keeps you from double-booking. Everything is saved in
              this browser, so you can pick up where you left off.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#book"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 font-semibold text-white shadow transition-colors hover:bg-blue-700"
              >
                <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                Book appointment
              </a>
              <a
                href="tel:108"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 font-semibold text-white shadow transition-colors hover:bg-slate-800"
              >
                <PhoneCall className="h-4 w-4" aria-hidden="true" />
                Emergency: 108
              </a>
            </div>
          </div>
          <div className="w-full lg:max-w-xl">
            <LiveStats />
          </div>
        </div>
      </section>

      <section className="grid scroll-mt-6 gap-6 lg:grid-cols-12" id="book">
        <div className="lg:col-span-8">
          <div className="rounded-2xl border border-slate-200/70 bg-white/90 p-4 shadow-sm backdrop-blur-xl sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Appointment calendar</h2>
                <p className="text-sm text-slate-500">Select a date to see its schedule or book a slot.</p>
              </div>
              <span className="hidden items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 sm:inline-flex">
                Saved in this browser
              </span>
            </div>
            <Calendar />
          </div>
        </div>
        <div className="space-y-4 lg:col-span-4">
          <UpcomingAppointments />
          <div className="rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 p-6 text-white shadow-lg">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2">
                <p className="text-sm font-semibold uppercase tracking-wide text-white/80">In an emergency</p>
                <h3 className="text-2xl font-bold leading-tight">Don&apos;t book — call 108</h3>
                <p className="text-sm text-white/80">
                  108 is India&apos;s emergency ambulance number. This booking tool is for routine visits only.
                </p>
              </div>
              <div className="rounded-xl bg-white/15 p-3">
                <PhoneCall className="h-6 w-6" aria-hidden="true" />
              </div>
            </div>
            <a
              href="tel:108"
              className="mt-5 inline-flex rounded-xl bg-white px-4 py-2 text-lg font-semibold text-blue-700 shadow transition hover:bg-blue-50"
            >
              Call 108
            </a>
          </div>
          <div className="space-y-3 rounded-2xl border border-slate-200/70 bg-white/90 p-5 shadow-sm">
            <h3 className="text-lg font-semibold text-slate-900">Tips</h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li className="flex items-start gap-2"><span className="mt-1.5 h-2 w-2 flex-none rounded-full bg-emerald-500" aria-hidden="true" />Use the arrow keys to move around the calendar.</li>
              <li className="flex items-start gap-2"><span className="mt-1.5 h-2 w-2 flex-none rounded-full bg-blue-500" aria-hidden="true" />Deleted a booking by mistake? Tap Undo in the toast.</li>
              <li className="flex items-start gap-2"><span className="mt-1.5 h-2 w-2 flex-none rounded-full bg-indigo-500" aria-hidden="true" />Add a reason so the doctor has context.</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

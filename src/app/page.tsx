import Calendar from "@/components/Calendar";
import LiveStats from "@/components/LiveStats";
import UpcomingAppointments from "@/components/UpcomingAppointments";
import { CalendarCheck, PhoneCall } from "lucide-react";

export default function Home() {
  return (
    <div className="space-y-8">
      <section className="relative isolate animate-fade-up overflow-hidden rounded-[2rem] border border-white bg-gradient-to-br from-brand-50 via-white to-accent-50 p-6 shadow-soft pb-14 sm:p-8 sm:pb-14 lg:p-10 lg:pb-16">
        {/* Heartbeat line drawing itself across the banner */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 120"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-14 w-full text-brand-300/60"
        >
          <path
            d="M0 70 H170 L190 70 L205 30 L222 105 L240 50 L252 70 H360 L374 70 L386 48 L398 86 L410 70 H600"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="600"
            className="animate-pulse-line"
          />
        </svg>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-20 opacity-60 [background-image:radial-gradient(rgb(15_30_36/0.07)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_80%_20%,#000,transparent_70%)]"
        />

        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-4">
            <p className="inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white/80 px-3 py-1 text-xs font-semibold text-brand-700 shadow-sm backdrop-blur">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-500" aria-hidden="true" />
              Appointments
            </p>
            <h1 className="max-w-xl text-3xl font-extrabold leading-[1.1] text-slate-900 sm:text-4xl">
              Book and manage visits{" "}
              <span className="bg-gradient-to-r from-brand-600 to-accent-500 bg-clip-text text-transparent">with clarity</span>
            </h1>
            <p className="max-w-xl text-[15px] leading-relaxed text-slate-600">
              Choose a doctor and an open time slot, and the calendar keeps you from double-booking. Everything is saved in
              this browser, so you can pick up where you left off.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#book"
                className="group inline-flex items-center gap-2 rounded-full bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_10px_22px_-10px_rgb(31_138_149/0.9)] transition hover:bg-brand-700 active:scale-[0.97]"
              >
                <CalendarCheck className="h-4 w-4 transition-transform group-hover:-rotate-6" aria-hidden="true" />
                Book appointment
              </a>
              <a
                href="tel:108"
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-rose-200 hover:text-rose-600"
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
          <div className="animate-fade-up rounded-3xl border border-slate-200/70 bg-white/90 p-4 shadow-soft backdrop-blur-xl [animation-delay:80ms] sm:p-6">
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
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-rose-500 to-rose-600 p-6 text-white shadow-[0_20px_40px_-22px_rgb(225_29_72/0.8)]">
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
              className="mt-5 inline-flex rounded-full bg-white px-5 py-2 text-base font-semibold text-rose-600 shadow transition hover:bg-rose-50"
            >
              Call 108
            </a>
          </div>
          <div className="space-y-3 rounded-3xl border border-slate-200/70 bg-white/90 p-5 shadow-soft">
            <h3 className="text-lg font-semibold text-slate-900">Tips</h3>
            <ul className="space-y-2 text-sm text-slate-600">
              <li className="flex items-start gap-2"><span className="mt-1.5 h-2 w-2 flex-none rounded-full bg-emerald-500" aria-hidden="true" />Use the arrow keys to move around the calendar.</li>
              <li className="flex items-start gap-2"><span className="mt-1.5 h-2 w-2 flex-none rounded-full bg-brand-500" aria-hidden="true" />Deleted a booking by mistake? Tap Undo in the toast.</li>
              <li className="flex items-start gap-2"><span className="mt-1.5 h-2 w-2 flex-none rounded-full bg-accent-400" aria-hidden="true" />Add a reason so the doctor has context.</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

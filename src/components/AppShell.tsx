"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import Sidebar from "./Sidebar";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <div className="flex min-h-screen bg-[#f5f9fa] text-slate-900">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:shadow-lg"
      >
        Skip to content
      </a>

      <aside className="sticky top-0 hidden h-screen flex-none border-r border-slate-200/70 lg:block">
        <Sidebar />
      </aside>

      {/* Mobile drawer. `inert` keeps its links out of the tab order and screen readers while closed. */}
      <div className={`fixed inset-0 z-40 lg:hidden ${open ? "pointer-events-auto" : "pointer-events-none"}`} inert={!open}>
        <div
          className={`absolute inset-0 bg-black/30 transition-opacity ${open ? "opacity-100" : "opacity-0"}`}
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
        <div
          className={`absolute left-0 top-0 h-full w-72 max-w-[85vw] transform transition-transform duration-200 ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="h-full border-r border-slate-200 bg-white shadow-xl">
            <Sidebar onNavigate={() => setOpen(false)} />
          </div>
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-slate-200/70 bg-white/80 px-4 py-3 backdrop-blur-xl lg:hidden">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="rounded-lg border border-slate-200 bg-white p-2 shadow-sm transition active:scale-95"
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">HealthCare</p>
            <p className="text-sm font-semibold text-slate-800">Doctor Booking</p>
          </div>
        </header>

        <main id="main" tabIndex={-1} className="flex-1 overflow-y-auto focus:outline-none">
          <div className="relative isolate w-full overflow-hidden px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
            <div aria-hidden="true" className="pointer-events-none absolute -right-32 -top-32 -z-10 h-96 w-96 animate-drift rounded-full bg-brand-100/70 blur-3xl" />
            <div aria-hidden="true" className="pointer-events-none absolute left-1/4 top-[28rem] -z-10 h-80 w-80 animate-drift rounded-full bg-accent-100/60 blur-3xl [animation-delay:-8s]" />
            <div className="mx-auto w-full max-w-6xl space-y-8">{children}</div>
          </div>
        </main>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, FileText, HeartPulse, LayoutDashboard, Phone, Pill } from "lucide-react";

const navigation = [
  { name: "Appointments", href: "/", icon: CalendarDays },
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Medical Records", href: "/records", icon: FileText },
  { name: "Prescriptions", href: "/prescriptions", icon: Pill },
];

export default function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-white lg:w-64">
      <div className="flex-none px-6 pb-6 pt-7">
        <div className="flex items-center gap-3">
          <div
            className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-brand-400 to-brand-700 text-white shadow-[0_8px_18px_-8px_rgb(31_138_149/0.9)]"
            aria-hidden="true"
          >
            <HeartPulse className="h-5 w-5" />
          </div>
          <div>
            {/* Not an <h1>: every page already has its own. */}
            <p className="font-[family-name:var(--font-jakarta)] text-lg font-extrabold leading-tight tracking-tight text-slate-900">
              Health<span className="text-brand-600">Care</span>
            </p>
            <p className="text-xs text-slate-500">Hospital System</p>
          </div>
        </div>
      </div>

      <p className="px-7 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Menu</p>
      <nav aria-label="Main" className="flex-1 space-y-1 overflow-y-auto px-4 pb-4">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={onNavigate}
              aria-current={isActive ? "page" : undefined}
              className={`group relative flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 ${
                isActive
                  ? "bg-brand-50 text-brand-700"
                  : "text-slate-500 hover:translate-x-0.5 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              {isActive && <span className="absolute -left-4 top-2 bottom-2 w-1 rounded-r-full bg-brand-500" aria-hidden="true" />}
              <span
                className={`grid h-8 w-8 place-items-center rounded-xl transition-colors ${
                  isActive ? "bg-white text-brand-600 shadow-sm" : "bg-slate-100/70 text-slate-500 group-hover:bg-white group-hover:text-brand-600"
                }`}
              >
                <item.icon className="h-4 w-4" aria-hidden="true" />
              </span>
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="m-4 flex-none space-y-3 rounded-3xl bg-gradient-to-br from-brand-600 to-brand-800 p-5 text-white shadow-[0_18px_36px_-20px_rgb(31_138_149/0.9)]">
        <a href="tel:108" className="flex items-center gap-3 rounded-lg" aria-label="Call emergency services, 108">
          <span className="relative grid h-10 w-10 place-items-center rounded-xl bg-white/15">
            <span className="absolute inset-0 animate-ping rounded-xl bg-white/10" aria-hidden="true" />
            <Phone className="h-5 w-5" aria-hidden="true" />
          </span>
          <span>
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-white/70">Emergency</span>
            <span className="block text-xl font-bold">108</span>
          </span>
        </a>
        <Link
          href="/#book"
          onClick={onNavigate}
          className="block rounded-xl bg-white px-3 py-2 text-center text-sm font-semibold text-brand-700 shadow transition hover:bg-brand-50"
        >
          Book visit
        </Link>
        <p className="text-center text-[11px] text-white/60">Demo app · uses sample data</p>
      </div>
    </div>
  );
}

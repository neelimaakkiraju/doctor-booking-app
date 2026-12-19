"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, FileText, LayoutDashboard, Phone, Pill } from "lucide-react";

const navigation = [
  { name: "Appointments", href: "/", icon: CalendarDays },
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Medical Records", href: "/records", icon: FileText },
  { name: "Prescriptions", href: "/prescriptions", icon: Pill },
];

export default function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full w-full flex-col overflow-hidden border border-gray-200/70 bg-white shadow-sm lg:w-64 lg:rounded-none lg:shadow-none">
      <div className="flex-none p-6 pb-4">
        <div className="flex items-center space-x-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100" aria-hidden="true">
            <span className="font-semibold text-blue-600">H</span>
          </div>
          <div>
            {/* Not an <h1>: every page already has its own. */}
            <p className="text-lg font-semibold leading-tight text-gray-900">HealthCare</p>
            <p className="text-sm text-gray-500">Hospital System</p>
          </div>
        </div>
      </div>

      <nav aria-label="Main" className="flex-1 space-y-1 overflow-y-auto px-4 pb-4">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={onNavigate}
              aria-current={isActive ? "page" : undefined}
              className={`flex items-center space-x-3 rounded-xl px-4 py-3 transition-all ${
                isActive ? "bg-blue-50 text-blue-700 shadow-sm" : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <item.icon className="h-5 w-5" aria-hidden="true" />
              <span className="text-sm font-semibold">{item.name}</span>
              {isActive && <span className="ml-auto h-2 w-2 rounded-full bg-blue-500" aria-hidden="true" />}
            </Link>
          );
        })}
      </nav>

      <div className="flex-none space-y-3 border-t border-blue-100/70 bg-gradient-to-r from-blue-50 to-indigo-50 p-5">
        <div className="flex items-center justify-between gap-3">
          <a href="tel:108" className="flex items-center gap-3 rounded-lg" aria-label="Call emergency services, 108">
            <span className="rounded-lg bg-white p-2 shadow-sm">
              <Phone className="h-5 w-5 text-blue-600" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-xs font-semibold uppercase tracking-wide text-blue-700">Emergency</span>
              <span className="block text-xl font-bold text-blue-600">108</span>
            </span>
          </a>
          <Link
            href="/#book"
            onClick={onNavigate}
            className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white shadow transition-colors hover:bg-blue-700"
          >
            Book visit
          </Link>
        </div>
        <p className="text-xs text-slate-500">Demo app · uses sample data</p>
      </div>
    </div>
  );
}

import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import AppShell from "@/components/AppShell";
import ToasterClient from "@/components/ToasterClient";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: { default: "HealthCare — Doctor appointment booking", template: "%s · HealthCare" },
  description:
    "A doctor appointment booking demo: pick a doctor and time slot, avoid double bookings, and manage your schedule from a keyboard-accessible calendar.",
};

export const viewport: Viewport = { themeColor: "#2563eb" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-slate-50 font-sans text-slate-900">
        <AppShell>{children}</AppShell>
        <ToasterClient />
      </body>
    </html>
  );
}

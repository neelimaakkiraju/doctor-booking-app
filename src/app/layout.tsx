import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import AppShell from "@/components/AppShell";
import ToasterClient from "@/components/ToasterClient";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-jakarta", display: "swap" });

export const metadata: Metadata = {
  title: { default: "HealthCare — Doctor appointment booking", template: "%s · HealthCare" },
  description:
    "A doctor appointment booking demo: pick a doctor and time slot, avoid double bookings, and manage your schedule from a keyboard-accessible calendar.",
};

export const viewport: Viewport = { themeColor: "#1f8a95" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jakarta.variable}`}>
      <body className="bg-[#f5f9fa] font-sans text-slate-900">
        <AppShell>{children}</AppShell>
        <ToasterClient />
      </body>
    </html>
  );
}

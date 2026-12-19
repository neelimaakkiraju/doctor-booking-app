import type { Metadata } from "next";

export const metadata: Metadata = { title: "Medical records" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

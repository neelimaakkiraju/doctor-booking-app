"use client";

import { Toaster } from "react-hot-toast";

export default function ToasterClient() {
  return (
    <Toaster
      position="bottom-center"
      toastOptions={{
        duration: 3500,
        style: { borderRadius: "12px", background: "#0f172a", color: "#fff", fontSize: "14px" },
      }}
    />
  );
}

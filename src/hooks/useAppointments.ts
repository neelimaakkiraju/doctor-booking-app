"use client";

import { useSyncExternalStore } from "react";
import { appointmentStore } from "@/lib/appointmentStore";

export function useAppointments() {
  const appointments = useSyncExternalStore(
    appointmentStore.subscribe,
    appointmentStore.getSnapshot,
    appointmentStore.getServerSnapshot
  );
  return {
    appointments,
    add: appointmentStore.add,
    update: appointmentStore.update,
    remove: appointmentStore.remove,
    replaceAll: appointmentStore.replaceAll,
  };
}

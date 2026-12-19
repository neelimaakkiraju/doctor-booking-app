import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Calendar from "./Calendar";
import ToasterClient from "./ToasterClient";
import { STORAGE_KEY } from "@/lib/appointments";

// Friday 10 May 2030, 08:00 — all 16 slots are still ahead of us today.
const NOW = new Date(2030, 4, 10, 8, 0);

function setup() {
  const user = userEvent.setup();
  render(
    <>
      <Calendar />
      <ToasterClient />
    </>
  );
  return user;
}

const seed = (items: unknown[]) => localStorage.setItem(STORAGE_KEY, JSON.stringify(items));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(NOW);
});
afterEach(() => vi.useRealTimers());

describe("Calendar", () => {
  it("shows the month with today selected and the 1st under the right weekday", () => {
    setup();
    expect(screen.getByText("May 2030")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Friday, May 10, today/ })).toHaveAttribute("aria-pressed", "true");
    // 1 May 2030 is a Wednesday → three leading cells (Sun–Tue) come from April.
    const buttons = screen.getAllByRole("button", { name: /, (April|May|June) \d+/ });
    expect(buttons[0]).toHaveAccessibleName(/Sunday, April 28/);
    expect(buttons[3]).toHaveAccessibleName(/Wednesday, May 1/);
  });

  it("books an appointment through the dialog and lists it for the day", async () => {
    const user = setup();
    await user.click(screen.getByRole("button", { name: "Book appointment" }));
    const dialog = screen.getByRole("dialog", { name: /book appointment/i });

    await user.click(within(dialog).getByRole("button", { name: "Book appointment" }));
    expect(within(dialog).getByText("Choose a doctor.")).toBeInTheDocument();
    expect(within(dialog).getByText("Choose a time slot.")).toBeInTheDocument();
    expect(within(dialog).getByText("Enter the patient's name.")).toBeInTheDocument();

    await user.selectOptions(within(dialog).getByLabelText("Doctor"), "johnson");
    await user.selectOptions(within(dialog).getByLabelText("Time"), "10:30");
    await user.type(within(dialog).getByLabelText("Patient name"), "Asha Rao");
    await user.click(within(dialog).getByRole("button", { name: "Book appointment" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText("Asha Rao")).toBeInTheDocument();
    expect(screen.getByText(/Dr\. Johnson · Cardiology/)).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)[0]).toMatchObject({ date: "2030-05-10", time: "10:30", doctorId: "johnson" });
  });

  it("does not offer a slot that is already booked for that doctor", async () => {
    seed([{ id: "1", date: "2030-05-10", time: "10:00", patientName: "Existing", reason: "", doctorId: "smith" }]);
    const user = setup();
    await user.click(screen.getByRole("button", { name: "Book appointment" }));
    const dialog = screen.getByRole("dialog");

    await user.selectOptions(within(dialog).getByLabelText("Doctor"), "smith");
    expect(within(dialog).queryByRole("option", { name: "10:00 AM" })).not.toBeInTheDocument();
    await user.selectOptions(within(dialog).getByLabelText("Doctor"), "lee");
    expect(within(dialog).getByRole("option", { name: "10:00 AM" })).toBeInTheDocument();
  });

  it("clears a chosen time that becomes unavailable after switching doctor", async () => {
    seed([{ id: "1", date: "2030-05-10", time: "10:00", patientName: "Existing", reason: "", doctorId: "smith" }]);
    const user = setup();
    await user.click(screen.getByRole("button", { name: "Book appointment" }));
    const dialog = screen.getByRole("dialog");
    await user.selectOptions(within(dialog).getByLabelText("Doctor"), "lee");
    await user.selectOptions(within(dialog).getByLabelText("Time"), "10:00");
    await user.selectOptions(within(dialog).getByLabelText("Doctor"), "smith");
    expect(within(dialog).getByLabelText("Time")).toHaveValue("");
  });

  it("moves the selected day with the arrow keys", async () => {
    const user = setup();
    screen.getByRole("button", { name: /Friday, May 10/ }).focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: /Saturday, May 11/ })).toHaveAttribute("aria-pressed", "true");
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("button", { name: /Saturday, May 18/ })).toHaveAttribute("aria-pressed", "true");
  });

  it("crosses into the next month when arrowing past the last visible day", async () => {
    const user = setup();
    await user.click(screen.getByRole("button", { name: /Friday, May 31/ }));
    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(screen.getByText("June 2030")).toBeInTheDocument();
  });

  it("deletes an appointment and brings it back with Undo", async () => {
    seed([{ id: "1", date: "2030-05-10", time: "11:00", patientName: "Priya Menon", reason: "Check-up", doctorId: "smith" }]);
    const user = setup();
    await user.click(screen.getByRole("button", { name: /Delete appointment for Priya Menon/ }));
    expect(screen.queryByText("Priya Menon")).not.toBeInTheDocument();

    await user.click(await screen.findByRole("button", { name: "Undo" }));
    expect(await screen.findByText("Priya Menon")).toBeInTheDocument();
  });

  it("migrates appointments saved by the old version (ISO dates, no doctor)", () => {
    seed([{ id: "old", date: new Date(2030, 4, 10).toISOString(), time: "09:30", patientName: "Legacy Patient", reason: "Old booking" }]);
    setup();
    expect(screen.getByText("Legacy Patient")).toBeInTheDocument();
    expect(screen.getByText("Doctor not assigned")).toBeInTheDocument();
  });

  it("recovers from corrupted storage", () => {
    localStorage.setItem(STORAGE_KEY, "{broken");
    setup();
    expect(screen.getByText("No appointments")).toBeInTheDocument();
  });

  it("disables booking on past dates", async () => {
    const user = setup();
    await user.click(screen.getByRole("button", { name: /Thursday, May 9/ }));
    expect(screen.getByRole("button", { name: "Book appointment" })).toBeDisabled();
  });
});

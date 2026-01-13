"use client";

import { useMemo, useState } from "react";
import { Calendar, Clock, CheckCircle2, User } from "lucide-react";

type BookingCalendarProps = {
  therapistName?: string;
};

type SlotTime = string;

export default function BookingCalendar({
  therapistName = "your Therapist",
}: BookingCalendarProps) {
  // generate next 14 days
  const days = useMemo(() => {
    const out: Date[] = [];
    const today = new Date();
    for (let i = 0; i < 14; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      out.push(d);
    }
    return out;
  }, []);

  const times: SlotTime[] = ["5:30 PM", "6:30 PM", "7:30 PM", "8:30 PM", "9:30 PM"];

  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<SlotTime | null>(null);

  const prettyDate = (d: Date | null) =>
    d
      ? d.toLocaleDateString("en-IN", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        })
      : "Not selected";

  const weekdayShort = (d: Date) =>
    d.toLocaleDateString("en-US", { weekday: "short" });

  const dayNumber = (d: Date) =>
    d.toLocaleDateString("en-US", { day: "2-digit" });

  const isSameDay = (a: Date | null, b: Date) =>
    !!a &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const handleConfirm = () => {
    if (!selectedDate || !selectedTime) return;
    alert(
      `Demo booking:\n${therapistName}\n${prettyDate(selectedDate)} at ${selectedTime}`
    );
  };

  return (
    <div className="w-full max-w-4xl bg-white rounded-[2rem] shadow-xl border border-beige/40 overflow-hidden text-textdark">
      <div className="grid grid-cols-1 md:grid-cols-[260px,1fr]">
        {/* LEFT SUMMARY / STEPS */}
        <aside className="bg-cream/70 border-r border-beige/40 p-6 space-y-6">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-bluegrey/10 text-bluegrey">
              <User className="h-5 w-5" />
            </span>
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-textdark/50">
                Book your Therapist
              </p>
              <p className="text-base font-semibold">
                {therapistName}
              </p>
            </div>
          </div>

          <div className="space-y-4 text-sm">
            <StepRow
              icon={<Calendar className="h-4 w-4" />}
              label="Step 1 — Choose Date"
              active
            />
            <StepRow
              icon={<Clock className="h-4 w-4" />}
              label="Step 2 — Choose Time"
              active={!!selectedDate}
            />
            <StepRow
              icon={<CheckCircle2 className="h-4 w-4" />}
              label="Step 3 — Confirm Booking"
              active={!!selectedDate && !!selectedTime}
            />
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex items-center gap-2">
              <Calendar className="h-3 w-3 text-textdark/60" />
              <span className="font-medium text-textdark/70">
                {prettyDate(selectedDate)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-3 w-3 text-textdark/60" />
              <span className="font-medium text-textdark/70">
                {selectedTime ?? "Not selected"}
              </span>
            </div>
          </div>
        </aside>

        {/* RIGHT: DATE + TIME PICKER */}
        <section className="p-6 md:p-8 space-y-6">
          <header className="space-y-1">
            <h2 className="text-xl md:text-2xl font-serif font-semibold">
              Pick a date &amp; time for your appointment
            </h2>
            <p className="text-xs md:text-sm text-textdark/70">
              Choose a day and time slot that works best for you.
            </p>
          </header>

          <div className="grid gap-6 md:grid-cols-[2fr,1.3fr]">
            {/* calendar days */}
            <div className="space-y-3">
              <div className="grid grid-cols-7 text-[11px] font-medium text-textdark/50">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                  <span key={d} className="text-center">
                    {d}
                  </span>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-2">
                {days.map((d) => {
                  const selected = isSameDay(selectedDate, d);
                  return (
                    <button
                      key={d.toISOString()}
                      type="button"
                      onClick={() => {
                        setSelectedDate(d);
                        setSelectedTime(null);
                      }}
                      className={[
                        "aspect-square rounded-xl border text-sm flex flex-col items-center justify-center transition-smooth",
                        selected
                          ? "bg-bluegrey text-white border-bluegrey shadow-soft"
                          : "bg-white border-beige/60 text-textdark hover:border-bluegrey/40 hover:bg-beige/30",
                      ].join(" ")}
                    >
                      <span className="text-[11px] opacity-70">
                        {weekdayShort(d)}
                      </span>
                      <span className="text-base font-semibold">
                        {dayNumber(d)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* time slots */}
            <div className="space-y-3">
              <p className="text-xs font-medium text-textdark/60">
                {selectedDate
                  ? prettyDate(selectedDate)
                  : "Select a date to see available times"}
              </p>
              <div className="space-y-2">
                {times.map((t) => {
                  const selected = selectedTime === t;
                  const disabled = !selectedDate;
                  return (
                    <button
                      key={t}
                      type="button"
                      disabled={disabled}
                      onClick={() => setSelectedTime(t)}
                      className={[
                        "w-full px-4 py-3 rounded-xl border text-sm font-medium text-left transition-smooth",
                        disabled
                          ? "border-beige/60 bg-cream/70 text-textdark/40 cursor-not-allowed"
                          : selected
                          ? "border-bluegrey bg-bluegrey text-white shadow-soft"
                          : "border-beige/70 bg-white hover:border-bluegrey/50 hover:bg-beige/40",
                      ].join(" ")}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* confirm button */}
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={handleConfirm}
              disabled={!selectedDate || !selectedTime}
              className="px-6 py-3 rounded-soft bg-bluegrey text-white text-sm font-medium shadow-soft disabled:opacity-40 disabled:cursor-not-allowed hover:bg-bluegrey/90 transition-smooth"
            >
              Book Now →
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

function StepRow({
  icon,
  label,
  active,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
}) {
  return (
    <div className="flex items-center gap-2">
      <span
        className={[
          "inline-flex h-7 w-7 items-center justify-center rounded-full border text-[11px]",
          active
            ? "border-bluegrey bg-bluegrey/10 text-bluegrey"
            : "border-beige/70 text-textdark/50 bg-white/60",
        ].join(" ")}
      >
        {icon}
      </span>
      <span
        className={`${
          active ? "text-textdark font-medium" : "text-textdark/60"
        } text-xs`}
      >
        {label}
      </span>
    </div>
  );
}

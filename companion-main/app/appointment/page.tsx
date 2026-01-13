"use client";

import { CalendarClock, User } from "lucide-react";

const CALENDLY_URL =
  "https://calendly.com/companionllm/book-your-session";

export default function AppointmentPage() {
  return (
    <div className="min-h-screen bg-cream px-4 py-10 flex items-center justify-center">
      <div className="w-full max-w-6xl bg-white rounded-[2rem] shadow-xl border border-beige/40 overflow-hidden flex flex-col md:flex-row">

        {/* LEFT INFO PANEL */}
        <aside className="w-full md:w-1/3 bg-cream/60 border-r border-beige/40 p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-white flex items-center justify-center shadow-soft">
              <User className="h-6 w-6 text-bluegrey" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-textdark/60">
                Companion
              </p>
              <h2 className="text-xl font-serif font-semibold text-textdark">
                Book your Therapist
              </h2>
            </div>
          </div>

          <div className="space-y-3 text-sm text-textdark/70">
            <p className="flex items-center gap-2 font-medium text-bluegrey">
              <CalendarClock className="h-4 w-4" />
              30-minute gentle check-in
            </p>
            <p>
              Choose a date and time that feels right. Once you confirm,
              Calendly will send you the meeting details and reminders.
            </p>
            <p className="text-xs text-textdark/60">
              Your time zone is detected automatically, so all slots are shown
              in your local time.
            </p>
          </div>
        </aside>

        {/* RIGHT: CALENDLY EMBED */}
        <main className="w-full md:w-2/3 bg-white p-4 md:p-8">
          <div className="h-[650px] md:h-[730px] rounded-2xl border border-beige/40 overflow-hidden shadow-subtle">
            <iframe
              src={CALENDLY_URL}
              title="Book your Companion session"
              className="w-full h-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </main>
      </div>
    </div>
  );
}

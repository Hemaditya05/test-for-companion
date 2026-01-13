"use client";

import { X } from "lucide-react";

const CALENDLY_URL =
  "https://calendly.com/companionllm/book-your-session";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CalendlyWidget({ isOpen, onClose }: BookingModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      {/* OUTER CARD */}
      <div className="relative w-full max-w-6xl h-[90vh] bg-cream rounded-[1.75rem] shadow-2xl border border-beige/40 overflow-hidden flex flex-col">
        {/* HEADER */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-beige/40 bg-white/80">
          <h2 className="text-lg md:text-xl font-serif font-semibold text-textdark">
            Book your Therapist
          </h2>
          <button
            onClick={onClose}
            className="rounded-full p-2 hover:bg-beige/60 transition"
          >
            <X className="h-5 w-5 text-textdark/70" />
          </button>
        </div>

        {/* CALENDLY AREA – fills the card */}
        <div className="flex-1">
          <iframe
            src={CALENDLY_URL}
            className="w-full h-full border-0"
            scrolling="no"
          />
        </div>
      </div>
    </div>
  );
}
export default CalendlyWidget;
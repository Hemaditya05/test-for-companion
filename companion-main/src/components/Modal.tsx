"use client";

import { ReactNode } from "react";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
}

export default function Modal({ isOpen, onClose, title, children }: ModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      {/* Click outside to close */}
      <div
        className="absolute inset-0"
        onClick={onClose}
      />

      {/* Card */}
      <div className="relative z-10 w-full max-w-4xl bg-white rounded-[24px] shadow-2xl border border-beige/40 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-beige/30 bg-cream/70">
          <h2 className="text-lg font-serif font-semibold text-textdark">
            {title ?? "Schedule a session"}
          </h2>
          <button
            onClick={onClose}
            className="text-textdark/60 hover:text-textdark text-xl leading-none px-2"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {/* Content area (we'll put the calendar here later) */}
        <div className="p-4 md:p-6 h-[520px]">
          {children}
        </div>
      </div>
    </div>
  );
}

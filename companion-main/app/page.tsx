"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Heart,
  MessageCircle,
  BookOpen,
  BarChart3,
  Shield,
  CalendarClock,
} from "lucide-react";
import Modal from "@/components/Modal";
import CalendlyWidget from "@/components/CalendlyWidget";

export default function LandingPage() {
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  return (
    <div className="min-h-screen bg-cream text-textdark">
      <Modal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        title="Book your Therapist"
      >
        <div className="w-full flex justify-center">
          <CalendlyWidget
            isOpen={isBookingOpen}
            onClose={() => setIsBookingOpen(false)}
          />
        </div>
      </Modal>

      {/* HERO */}
      <section className="relative overflow-hidden pt-24 pb-32">
        <div className="absolute inset-0 gradient-shell" />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 md:grid-cols-2">
            {/* LEFT */}
            <div className="space-y-6">
              <div className="inline-flex items-center space-x-2 rounded-full border border-pastelPink/60 bg-white/70 px-5 py-2 shadow-soft">
                <Heart className="h-4 w-4 text-softbrown" />
                <span className="text-sm font-semibold">
                  Your Mental Wellness Ally
                </span>
              </div>

              {/* ✅ SINGLE SEO H1 */}
              <h1 className="text-[2.8rem] leading-tight font-serif md:text-[3.25rem]">
                Your Personal AI Companion for Mental Wellbeing
              </h1>

              {/* ✅ FIRST 100 WORDS (SEO WEIGHT) */}
              <p className="max-w-xl text-lg text-textdark/70">
                Companion is an AI Companion that helps you reflect, journal, and
                improve mental wellbeing through calm conversations, guided
                mindfulness rituals, and emotional support—available whenever
                you need it.
              </p>

              <div className="flex flex-col gap-4 pt-4 sm:flex-row">
                <Link
                  href="/auth/register"
                  className="rounded-soft bg-bluegrey px-8 py-4 text-center font-medium text-white shadow-medium"
                >
                  Start your healing journey
                </Link>
                <Link
                  href="/auth/login"
                  className="rounded-soft border px-8 py-4 text-center font-medium text-bluegrey"
                >
                  Sign in
                </Link>
              </div>
            </div>

            {/* RIGHT CARD */}
            <div className="flex justify-center">
              <div className="w-full max-w-md bg-white/95 rounded-[2rem] p-6 shadow-2xl space-y-4">
                <p className="text-xs uppercase tracking-widest text-textdark/50">
                  live support
                </p>

                <h2 className="text-2xl font-serif">
                  Talk or take action — whenever you're ready
                </h2>

                <p className="text-sm text-textdark/70">
                  Start a conversation with your AI Companion or book a private
                  human session.
                </p>

                <div className="grid grid-cols-2 gap-4">
                  <Link
                    href="/auth/login?next=/companion"
                    className="rounded-2xl border p-4 text-left"
                  >
                    <MessageCircle className="h-5 w-5 mb-2" />
                    <p className="font-semibold text-sm">Chat</p>
                  </Link>

                  <button
                    onClick={() => setIsBookingOpen(true)}
                    className="rounded-2xl border p-4 text-left"
                  >
                    <CalendarClock className="h-5 w-5 mb-2" />
                    <p className="font-semibold text-sm">Book Session</p>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PRIVACY */}
      <section className="py-20 text-center">
        <Shield className="mx-auto h-12 w-12 mb-4" />
        <h2 className="text-2xl font-serif">
          Private, secure, and judgment-free
        </h2>
        <p className="mt-4 text-textdark/70 max-w-3xl mx-auto">
          Companion encrypts every message and journal entry. You stay in full
          control.
        </p>
      </section>
    </div>
  );
}

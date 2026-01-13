"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import FeedbackForm from "@/components/FeedbackForm";

import {
  Calendar,
  Heart,
  MessageCircle,
  NotebookPen,
  Sparkles,
  TrendingUp,
} from "lucide-react";

interface Appointment {
  id: string;
  date: string;
  time: string;
  notes?: string | null;
  status: string;
}

interface JournalEntry {
  id: string;
  title: string;
  content: string;
  mood_summary?: string | null;
  created_at: string;
}

interface Assessment {
  id: string;
  score: number;
  created_at: string;
}

interface WellnessActivity {
  id: string;
  title: string;
  description: string;
  type: "CBT" | "DBT" | string;
}

interface Profile {
  id: string;
  name?: string | null;
  email: string;
}

type Nullable<T> = T | null;

const DashboardPage = () => {
  const [profile, setProfile] = useState<Nullable<Profile>>(null);
  const [lastJournal, setLastJournal] = useState<Nullable<JournalEntry>>(null);
  const [latestAssessment, setLatestAssessment] =
    useState<Nullable<Assessment>>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [wellnessSuggestions, setWellnessSuggestions] = useState<
    WellnessActivity[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing] = useState(false); // you can wire this later if needed

  useEffect(() => {
    let cancelled = false;

    async function loadDashboard() {
      setIsLoading(true);
      try {
        const { data: userResult } = await supabase.auth.getUser();
        const user = userResult?.user;

        if (!user) {
          window.location.href = "/auth/login";
          return;
        }

        const userId = user.id;

        const [
          { data: profileRow },
          { data: journalRows },
          { data: assessmentRows },
          { data: appointmentRows },
          { data: wellnessRows },
        ]: [
          { data: Profile | null },
          { data: JournalEntry[] | null },
          { data: Assessment[] | null },
          { data: Appointment[] | null },
          { data: WellnessActivity[] | null }
        ] = await Promise.all([
          supabase
            .from("profiles")
            .select("*")
            .eq("id", userId)
            .maybeSingle(),
          supabase
            .from("journals")
            .select("*")
            .eq("user_id", userId)
            .order("created_at", { ascending: false })
            .limit(1),
          supabase
            .from("assessments")
            .select("*")
            .eq("user_id", userId)
            .order("created_at", { ascending: false })
            .limit(1),
          supabase
            .from("appointments")
            .select("*")
            .eq("user_id", userId)
            .order("date", { ascending: true })
            .order("time", { ascending: true }),
          supabase
            .from("wellness_activities")
            .select("*")
            .order("created_at", { ascending: true })
            .limit(4),
        ]);

        if (cancelled) return;

        setProfile(profileRow ?? null);
        setLastJournal(journalRows?.[0] ?? null);
        setLatestAssessment(assessmentRows?.[0] ?? null);
        setAppointments(appointmentRows ?? []);
        setWellnessSuggestions(wellnessRows ?? []);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, []);

  const moodSummary = (() => {
    if (lastJournal?.mood_summary) return lastJournal.mood_summary;
    if (latestAssessment?.score != null) {
      return `Latest assessment score: ${Math.round(
        latestAssessment.score
      )}%`;
    }
    return "No recent mood data yet. Try a quick assessment or write a short journal entry.";
  })();

  const upcomingAppointment = useMemo(() => {
    if (!appointments.length) return null;
    const now = new Date();
    return (
      appointments.find((apt) => {
        const date = new Date(`${apt.date}T${apt.time}`);
        return date >= now && apt.status !== "cancelled";
      }) ?? null
    );
  }, [appointments]);

  const displayName =
    profile?.name || profile?.email?.split("@")[0] || "Friend";

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-cream">
        <div className="flex-1 flex items-center justify-center">
          <p className="text-textdark/70 text-sm tracking-wide">
            Loading your personal dashboard…
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        {/* Header */}
        <section className="flex flex-col gap-3">
          <p className="text-xs uppercase tracking-[0.18em] text-textdark/60">
            your space · your pace
          </p>
          <h1 className="text-3xl sm:text-4xl font-serif font-semibold text-textdark flex items-center gap-3">
            <Heart className="h-7 w-7 text-softbrown" />
            <span>Welcome back, {displayName}</span>
          </h1>
          <p className="text-textdark/70 max-w-xl">
            Here’s a gentle snapshot of how you’ve been doing lately. Come back
            here whenever you need to pause, reflect, or reset.
          </p>
        </section>

        {/* Top row cards */}

        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <DashboardCard
            icon={<MessageCircle className="h-6 w-6 text-bluegrey" />}
            title="AI Companion"
            description="Pick up your last conversation or start a fresh one whenever you’re ready."
            href="/chat"
            cta="Open chat"
          />
          <DashboardCard
            icon={<TrendingUp className="h-6 w-6 text-softbrown" />}
            title="Today’s mood"
            description={moodSummary}
            href="/assessment"
            cta="Check in with yourself"
          />

          <DashboardCard
            icon={<NotebookPen className="h-6 w-6 text-bluegrey" />}
            title="Journaling"
            description={
              lastJournal
                ? `Last entry: ${new Date(
                    lastJournal.created_at
                  ).toLocaleDateString()} · “${lastJournal.title}”`
                : "You haven’t written recently. Even two lines count."
            }
            href="/journal"
            cta={lastJournal ? "Open journal" : "Start a new entry"}
          />

          
        </section>

        {/* Appointments + quick actions */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 space-y-6">
            {upcomingAppointment && (
              <div className="bg-white rounded-soft-lg shadow-medium border border-beige/40 px-6 py-5 flex flex-col gap-3 fade-in">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-pastelBlue/20">
                    <Calendar className="h-5 w-5 text-bluegrey" />
                  </span>
                  <div>
                    <h2 className="text-lg font-serif font-semibold text-textdark">
                      Your next appointment
                    </h2>

                    <p className="text-xs text-textdark/60 uppercase tracking-[0.16em]">
                      gentle reminder
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 text-sm text-textdark">
                  <p>
                    <span className="font-medium">Date:</span>{" "}
                    {new Date(
                      upcomingAppointment.date
                    ).toLocaleDateString()}
                  </p>
                  <p>
                    <span className="font-medium">Time:</span>{" "}
                    {upcomingAppointment.time}
                  </p>
                  <p className="flex-1">
                    <span className="font-medium">Status:</span>{" "}
                    {upcomingAppointment.status}
                  </p>
                </div>

                {upcomingAppointment.notes && (
                  <p className="text-sm text-textdark/70">
                    {upcomingAppointment.notes}
                  </p>
                )}

                <div className="pt-1">
                  <Link
                    href="/appointment"
                    className="text-sm font-medium text-bluegrey hover:underline"
                  >
                    View all appointments →
                  </Link>
                </div>
              </div>
            )}

            <div className="bg-white rounded-soft-lg shadow-medium border border-beige/40 px-6 py-5 space-y-4 fade-in">
              <h2 className="text-lg font-serif font-semibold text-textdark">
                Quick actions
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <QuickLink href="/chat" label="Chat" />
                <QuickLink href="/journal" label="Journal" />
                <QuickLink href="/wellness" label="Wellness" />
                <QuickLink href="/assessment" label="Assessment" />
              </div>
            </div>
          </div>

          {/* Wellness suggestions */}
          <div className="bg-white rounded-soft-lg shadow-medium border border-beige/40 px-6 py-5 space-y-4 fade-in">
  <div className="flex items-center gap-2">
    <Sparkles className="h-5 w-5 text-bluegrey" />
    <h2 className="text-lg font-serif font-semibold text-textdark">
      Suggested activities
    </h2>
  </div>

  {wellnessSuggestions.length === 0 ? (
    <p className="text-sm text-textdark/65">
      No wellness activities yet.&nbsp;
      <Link
        href="/wellness"
        className="font-medium text-bluegrey hover:underline"
      >
        Go to the Wellness page
      </Link>{" "}
      to explore calming exercises and practices.
    </p>
  ) : (
    <ul className="space-y-3">
      {wellnessSuggestions.map((activity) => (
        <li
          key={activity.id}
          className="rounded-soft border border-beige/40 px-4 py-3 hover:border-bluegrey/50 hover:bg-cream/60 transition-smooth"
        >
          <p className="text-sm font-medium text-textdark">
            {activity.title}
          </p>
          <p className="text-[11px] uppercase tracking-[0.16em] text-textdark/60 mt-1">
            {activity.type}
          </p>
          <p className="text-sm text-textdark/70 mt-2 line-clamp-3">
            {activity.description}
          </p>
        </li>
      ))}
    </ul>
  )}
</div>

        </section>

        {/* Feedback card on dashboard */}
        <section className="rounded-soft border border-beige/60 bg-white/95 p-4 shadow-subtle fade-in">
          <h2 className="text-lg font-serif font-semibold text-textdark mb-1">
            How is Companion feeling for you?
          </h2>
          <p className="text-xs text-textdark/60 mb-3">
            This is still in early stages — a quick 10-second feedback really
            helps improve it.
          </p>
          <FeedbackForm compact />
        </section>

        {/* Quote */}
        <section className="bg-white rounded-soft-lg shadow-medium border border-beige/40 px-6 py-6 fade-in">
          <p className="text-sm uppercase tracking-[0.18em] text-textdark/50 mb-3">
            daily reflection
          </p>
          <p className="text-lg sm:text-xl font-serif text-textdark leading-relaxed">
            “You are not your thoughts. You are the observer of your thoughts.
            You are the space in which everything happens.”
          </p>
          <p className="text-sm text-textdark/60 mt-2">— Eckhart Tolle</p>
        </section>

        {isRefreshing && (
          <p className="text-center text-xs text-textdark/50">
            Updating your data…
          </p>
        )}
      </main>
    </div>
  );
};

export default DashboardPage;

interface DashboardCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  cta: string;
  href: string;
}

function DashboardCard({
  icon,
  title,
  description,
  cta,
  href,
}: DashboardCardProps) {
  return (
    <div className="bg-white rounded-soft-lg shadow-medium border border-beige/40 px-6 py-5 space-y-4 fade-in">
      <div className="inline-flex h-10 w-10 items-center justify-center rounded-soft bg-pastelBlue/20">
        {icon}
      </div>
      <div>
        <h2 className="text-lg font-serif font-semibold text-textdark mb-1">
          {title}
        </h2>
        <p className="text-sm text-textdark/70">{description}</p>
      </div>
      <Link
        href={href}
        className="inline-flex text-sm font-medium text-bluegrey hover:underline"
      >
        {cta} →
      </Link>
    </div>
  );
}

interface QuickLinkProps {
  href: string;
  label: string;
}

function QuickLink({ href, label }: QuickLinkProps) {
  return (
    <Link
      href={href}
      className="rounded-soft border border-beige/50 bg-cream px-3 py-2 text-center text-sm font-medium text-textdark hover:bg-white hover:border-bluegrey/40 transition-smooth"
    >
      {label}
    </Link>
  );
}

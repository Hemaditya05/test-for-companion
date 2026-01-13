"use client";

import { useState, useMemo, useEffect } from "react";
import { Heart, Sparkles } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import WellnessCard from "@/components/WellnessCard";
import { wellnessActivities } from "@/data/wellnessActivities";
import { useAuthGuard } from "@/hooks/useAuthGuard";

export default function WellnessPage() {
  const { user, loading } = useAuthGuard();
  const [selectedActivity, setSelectedActivity] = useState<any>(null);
  const [filter, setFilter] = useState<
    "ALL" | "CBT" | "DBT" | "Mindfulness" | "Breathing" | "Grounding"
  >("ALL");

  // timer state (for details view)
  const [timer, setTimer] = useState(0);
  const [progress, setProgress] = useState(0);

  // when activity changes, (re)start timer if it has duration
  useEffect(() => {
    if (selectedActivity?.duration && selectedActivity.duration > 0) {
      setTimer(selectedActivity.duration);
      setProgress(0);
    } else {
      setTimer(0);
      setProgress(0);
    }
  }, [selectedActivity]);

  // ticking timer
  useEffect(() => {
    if (timer <= 0) return;
    const interval = setInterval(() => {
      setTimer((prev) => prev - 1);
      setProgress((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timer]);

  // ------------------------------
  // FILTER LOGIC
  // ------------------------------
  const filteredActivities = useMemo(() => {
    if (filter === "ALL") return wellnessActivities;
    return wellnessActivities.filter((a) => a.type === filter);
  }, [filter]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream">
        <p className="text-textdark/70">Loading curated activities...</p>
      </div>
    );
  }

  // ------------------------------
  // ACTIVITY DETAILS PAGE
  // ------------------------------
  if (selectedActivity) {
    const duration = selectedActivity.duration || 0;
    const percent =
      duration > 0 ? Math.min(100, (progress / duration) * 100) : 0;

    return (
      <div className="min-h-screen bg-cream px-4 py-8 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto space-y-6">
          <button
            className="text-bluegrey hover:underline text-sm font-medium"
            onClick={() => {
              setSelectedActivity(null);
              setTimer(0);
              setProgress(0);
            }}
          >
            ← Back to activities
          </button>

          <div className="bg-white rounded-soft-lg shadow-medium p-8 border border-beige/30 fade-in space-y-6">
            <span
              className={`px-4 py-1 rounded-full text-xs font-semibold ${
                selectedActivity.type === "CBT"
                  ? "bg-pastelBlue text-bluegrey"
                  : selectedActivity.type === "DBT"
                  ? "bg-pastelPink text-softbrown"
                  : "bg-cream text-textdark"
              }`}
            >
              {selectedActivity.type}
            </span>

            <h2 className="text-3xl font-serif font-semibold text-textdark">
              {selectedActivity.title}
            </h2>

            <p className="text-textdark/70 leading-relaxed">
              {selectedActivity.description}
            </p>

            <ol className="space-y-4">
              {selectedActivity.steps.map((step: string, idx: number) => (
                <li key={idx} className="flex items-start space-x-4">
                  <div className="w-8 h-8 rounded-full bg-bluegrey text-white flex items-center justify-center font-semibold">
                    {idx + 1}
                  </div>
                  <p className="text-textdark/80">{step}</p>
                </li>
              ))}
            </ol>

            {/* TIMER UI (only if duration > 0) */}
            {duration > 0 && (
              <div className="mt-4 flex flex-col items-center">
                <div className="relative w-24 h-24 rounded-full border-4 border-bluegrey flex items-center justify-center text-lg font-semibold text-bluegrey overflow-hidden">
                  {timer}s
                  <div
                    className="absolute top-0 left-0 h-24 bg-bluegrey/10"
                    style={{
                      width: `${percent}%`,
                      transition: "width 1s linear",
                    }}
                  />
                </div>
                <p className="mt-2 text-xs text-textdark/60">
                  Follow the steps while the timer gently counts down.
                </p>
                {timer <= 0 && (
                  <p className="mt-1 text-xs text-textdark/70">
                    Session complete. You can repeat or choose another practice.
                  </p>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setSelectedActivity(null);
                setTimer(0);
                setProgress(0);
              }}
              className="mt-6 px-4 py-2 rounded-soft bg-bluegrey text-white hover:bg-bluegrey/90 transition-smooth text-sm"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ------------------------------
  // FILTER BUTTONS
  // ------------------------------
  const filterOptions = [
    "ALL",
    "CBT",
    "DBT",
    "Mindfulness",
    "Breathing",
    "Grounding",
  ] as const;

  return (
    <div className="min-h-screen bg-cream px-4 py-8 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <PageHeader
          title="Wellness Activities"
          subtitle="Find a soothing practice that matches how you're feeling"
          icon={<Heart className="h-8 w-8" />}
        />

        {/* FILTER BUTTONS */}
        <div className="flex flex-wrap gap-3">
          {filterOptions.map((type) => (
            <button
              key={type}
              className={`px-4 py-2 rounded-full border text-sm font-medium transition-smooth ${
                filter === type
                  ? "bg-bluegrey text-white border-bluegrey"
                  : "bg-white text-textdark border-beige/60"
              }`}
              onClick={() => setFilter(type)}
            >
              {type === "ALL" ? "All" : type}
            </button>
          ))}
        </div>

        {/* GRID OF CARDS */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredActivities.length === 0 ? (
            <p className="text-textdark/60">
              No activities available for this category.
            </p>
          ) : (
            filteredActivities.map((activity) => (
              <WellnessCard
                key={activity.id}
                {...activity}
                onStart={() => setSelectedActivity(activity)}
              />
            ))
          )}
        </div>

        {/* FOOTER SUGGESTION */}
        <div className="bg-white rounded-soft-lg shadow-medium p-6 border border-beige/30">
          <h3 className="text-xl font-serif font-semibold text-textdark mb-2 flex items-center space-x-2">
            <Sparkles className="h-5 w-5 text-bluegrey" />
            <span>Need something different?</span>
          </h3>
          <p className="text-sm text-textdark/70">
            Journaling about your current challenge helps Companion suggest
            personalized CBT/DBT practices. You can head to your journal or
            chat session and write what you're going through — the AI will guide
            you.
          </p>
        </div>
      </div>
    </div>
  );
}

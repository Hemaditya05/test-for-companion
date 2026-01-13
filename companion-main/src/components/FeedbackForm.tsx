"use client";

import { useState } from "react";

interface FeedbackFormProps {
  compact?: boolean;              // small style for dashboard
  onSubmitted?: () => void;       // callback for logout modal
}

export default function FeedbackForm({ compact, onSubmitted }: FeedbackFormProps) {
  const [rating, setRating] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rating && !message.trim()) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ rating, message }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to send feedback");

      setDone(true);
      if (onSubmitted) onSubmitted();
    } catch (err: any) {
      console.error("[Feedback] error:", err);
      alert(err?.message || "Could not send feedback");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="text-sm text-emerald-700">
        Thank you for your feedback 💚
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`space-y-3 ${
        compact ? "" : "p-4 rounded-soft border border-beige/60 bg-white shadow-subtle"
      }`}
    >
      {!compact && (
        <h3 className="text-sm font-semibold text-textdark">
          Share quick feedback
        </h3>
      )}

      <div className="flex items-center gap-2 text-xs text-textdark/80">
        <span>Overall experience today:</span>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setRating(n)}
            className={`h-6 w-6 rounded-full border flex items-center justify-center text-[11px] ${
              rating === n
                ? "bg-bluegrey text-white border-bluegrey"
                : "border-beige/60 text-textdark/70 hover:bg-cream"
            }`}
          >
            {n}
          </button>
        ))}
      </div>

      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Anything we can improve or something you liked?"
        className="w-full min-h-[80px] px-3 py-2 text-sm rounded-soft border border-beige/60 bg-cream focus:outline-none focus:ring-2 focus:ring-bluegrey/30 text-textdark placeholder:text-textdark/50"
      />

      <div className="flex justify-end gap-2">
        {onSubmitted && (
          <button
            type="button"
            className="text-xs text-textdark/60 hover:text-textdark"
            onClick={onSubmitted}
          >
            Skip
          </button>
        )}
        <button
          type="submit"
          disabled={submitting || (!rating && !message.trim())}
          className="px-4 py-2 text-xs rounded-soft bg-bluegrey text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-bluegrey/90 transition-smooth"
        >
          {submitting ? "Sending..." : "Submit"}
        </button>
      </div>
    </form>
  );
}

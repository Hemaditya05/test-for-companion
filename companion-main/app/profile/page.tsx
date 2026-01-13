"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import PageHeader from "@/components/PageHeader";
import {
  User,
  Mail,
  Phone,
  Calendar,
  Settings,
  MessageCircle,
} from "lucide-react";
import { useAuthGuard } from "@/hooks/useAuthGuard";

export default function ProfilePage() {
  const { user, loading } = useAuthGuard();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // 🔹 NEW: feedback state
  const [sessionRating, setSessionRating] = useState("");
  const [sessionNotes, setSessionNotes] = useState("");
  const [feedbackSaving, setFeedbackSaving] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const ratingOptions = [
    { value: "really_helpful", label: "Really helpful" },
    { value: "mostly_helpful", label: "Mostly helpful" },
    { value: "neutral", label: "Neutral" },
    {
      value: "overwhelming_not_helpful",
      label: "A bit overwhelming / not so helpful",
    },
  ];

  // --------------------------------------------------
  // LOAD PROFILE
  // --------------------------------------------------
  useEffect(() => {
    if (!user) return;

    async function loadProfile() {
      const { data } = await supabase
        .from("profiles")
        .select("full_name, phone, email")
        .eq("id", user.id)
        .single();

      if (data) {
        setFullName(data.full_name || "");
        setPhone(data.phone || "");
      } else {
        // fallback
        setFullName(
          user.user_metadata?.full_name || user.email?.split("@")[0] || ""
        );
      }
    }

    loadProfile();
  }, [user]);

  // --------------------------------------------------
  // SAVE PROFILE
  // --------------------------------------------------
  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);

    const { error } = await supabase.from("profiles").upsert({
      id: user.id,
      email: user.email,
      full_name: fullName,
      phone: phone,
      updated_at: new Date().toISOString(),
    });

    setIsSaving(false);

    if (error) {
      console.error(error);
      alert("Unable to update profile");
    } else {
      alert("Profile updated!");
    }
  };

  // --------------------------------------------------
  // SAVE FEEDBACK (presentation / session)
  // --------------------------------------------------
  const handleFeedbackSave = async () => {
    if (!user) return;

    if (!sessionRating) {
      alert("Please choose how today’s session felt for you.");
      return;
    }

    setFeedbackSaving(true);
    setFeedbackMessage(null);

    const { error } = await supabase.from("presentation_feedback").insert({
      user_id: user.id,
      rating: sessionRating,
      notes: sessionNotes || null,
    });

    setFeedbackSaving(false);

    if (error) {
      console.error("Feedback insert error:", error);
      alert("Unable to save feedback right now. Please try again.");
    } else {
      setFeedbackMessage("Thank you for sharing. Your feedback was saved.");
      setSessionRating("");
      setSessionNotes("");
    }
  };

  // --------------------------------------------------
  // LOGOUT
  // --------------------------------------------------
  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream">
        <p className="text-textdark/70">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream px-4 py-8 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <PageHeader
          title="Profile & Settings"
          subtitle="Manage your account and preferences"
          icon={<User className="h-8 w-8" />}
        />

        <div className="space-y-6">
          {/* PROFILE CARD */}
          <div className="bg-white rounded-soft-lg shadow-medium p-6 md:p-8 border border-beige/30 fade-in">
            <h3 className="text-xl font-serif font-semibold text-textdark mb-6 flex items-center space-x-2">
              <User className="h-5 w-5 text-bluegrey" />
              <span>Profile Information</span>
            </h3>

            <div className="space-y-6">
              {/* NAME */}
              <div>
                <label className="block text-sm font-medium text-textdark mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-4 py-3 rounded-soft bg-cream border border-beige/50 
                  focus:outline-none focus:ring-2 focus:ring-bluegrey/30 text-textdark"
                />
              </div>

              {/* EMAIL */}
              <div>
                <label className="block text-sm font-medium text-textdark mb-2 flex items-center space-x-2">
                  <Mail className="h-4 w-4" />
                  <span>Email</span>
                </label>
                <input
                  type="email"
                  value={user.email || ""}
                  disabled
                  className="w-full px-4 py-3 rounded-soft bg-beige/20 border border-beige/50 
                  text-textdark/50 cursor-not-allowed"
                />
              </div>

              {/* PHONE */}
              <div>
                <label className="block text-sm font-medium text-textdark mb-2 flex items-center space-x-2">
                  <Phone className="h-4 w-4" />
                  <span>Phone Number</span>
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-3 rounded-soft bg-cream border border-beige/50 
                  focus:outline-none focus:ring-2 focus:ring-bluegrey/30 text-textdark"
                  placeholder="+91 98765 43210"
                />
              </div>

              {/* MEMBER SINCE */}
              <div>
                <label className="block text-sm font-medium text-textdark mb-2 flex items-center space-x-2">
                  <Calendar className="h-4 w-4" />
                  <span>Member Since</span>
                </label>
                <input
                  type="text"
                  value={new Date(user.created_at).toLocaleDateString()}
                  disabled
                  className="w-full px-4 py-3 rounded-soft bg-beige/20 border border-beige/50 
                  text-textdark/50 cursor-not-allowed"
                />
              </div>

              {/* SAVE BTN */}
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="w-full px-6 py-3 rounded-soft bg-bluegrey text-white 
                hover:bg-bluegrey/90 disabled:opacity-50 transition-smooth shadow-soft font-medium"
              >
                {isSaving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>

          {/* 🔹 NEW: SESSION FEEDBACK CARD (for presentations / sessions) */}
          <div className="bg-white rounded-soft-lg shadow-medium p-6 md:p-8 border border-beige/30 fade-in">
            <h3 className="text-xl font-serif font-semibold text-textdark mb-4 flex items-center space-x-2">
              <MessageCircle className="h-5 w-5 text-bluegrey" />
              <span>Session Feedback</span>
            </h3>

            <p className="text-sm text-textdark/70 mb-4">
              A tiny check-in after a presentation or session. Completely
              optional, but it really helps us keep Companion gentle and useful.
            </p>

            {/* Question 1 */}
            <div className="mb-5 space-y-2">
              <p className="text-sm font-medium text-textdark">
                1. How did today’s session feel for you?
              </p>

              <div className="space-y-2">
                {ratingOptions.map((opt) => (
                  <label
                    key={opt.value}
                    className={`flex items-center gap-2 rounded-soft border px-3 py-2 text-sm cursor-pointer transition-smooth
                    ${
                      sessionRating === opt.value
                        ? "border-bluegrey bg-bluegrey/5 text-textdark"
                        : "border-beige/60 hover:bg-cream/70 text-textdark/80"
                    }`}
                  >
                    <input
                      type="radio"
                      name="session-rating"
                      value={opt.value}
                      checked={sessionRating === opt.value}
                      onChange={() => setSessionRating(opt.value)}
                      className="h-4 w-4 text-bluegrey"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Question 2 */}
            <div className="mb-4 space-y-2">
              <p className="text-sm font-medium text-textdark">
                2. Is there anything you’d like to share with us?
              </p>
              <p className="text-[11px] text-textdark/60">
                Thoughts, suggestions, or how we can support you better.
              </p>
              <textarea
                value={sessionNotes}
                onChange={(e) => setSessionNotes(e.target.value)}
                rows={4}
                className="w-full mt-1 px-3 py-2 rounded-soft border border-beige/60 bg-cream
                focus:outline-none focus:ring-2 focus:ring-bluegrey/30 text-sm text-textdark resize-none"
                placeholder="Type anything you’d like us to know..."
              />
            </div>

            <p className="text-[11px] text-textdark/60 mb-3">
              Your feedback helps us make future sessions gentler and more
              useful.
            </p>

            {feedbackMessage && (
              <div className="mb-3 rounded-soft border border-emerald-300 bg-emerald-50 px-3 py-2 text-[12px] text-emerald-900">
                {feedbackMessage}
              </div>
            )}

            <button
              onClick={handleFeedbackSave}
              disabled={feedbackSaving}
              className="w-full px-6 py-3 rounded-soft bg-bluegrey text-white font-medium
              hover:bg-bluegrey/90 disabled:opacity-50 transition-smooth shadow-soft"
            >
              {feedbackSaving ? "Sending..." : "Submit Feedback"}
            </button>
          </div>

          {/* ACCOUNT SETTINGS */}
          <div className="bg-white rounded-soft-lg shadow-medium p-6 md:p-8 border border-beige/30 fade-in">
            <h3 className="text-xl font-serif font-semibold text-textdark mb-6 flex items-center space-x-2">
              <Settings className="h-5 w-5 text-bluegrey" />
              <span>Account Settings</span>
            </h3>

            <button
              onClick={handleLogout}
              className="w-full px-6 py-3 rounded-soft bg-pastelPink/30 text-softbrown 
              hover:bg-pastelPink/40 transition-smooth border-2 border-pastelPink/50 font-medium"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

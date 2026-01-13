"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabaseClient";
import { Heart, Menu, X } from "lucide-react";
import type { User } from "@supabase/supabase-js";
import FeedbackForm from "@/components/FeedbackForm";

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    async function loadUser() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUser(user);
    }
    loadUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // actually sign out + redirect
  const logoutNow = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  // called when user clicks "Logout"
  const handleLogoutClick = () => {
    // only show feedback modal on FIRST logout in this browser
    const alreadyPrompted =
      typeof window !== "undefined" &&
      localStorage.getItem("feedback_prompt_shown") === "1";

    if (alreadyPrompted) {
      // normal logout
      logoutNow();
    } else {
      // show feedback modal
      setShowFeedbackModal(true);
    }
  };

  // called after feedback submit OR skip
  const handleFeedbackDone = () => {
    if (typeof window !== "undefined") {
      localStorage.setItem("feedback_prompt_shown", "1");
    }
    setShowFeedbackModal(false);
    logoutNow();
  };

  const navLinks = user
    ? [
        { href: "/dashboard", label: "Dashboard" },
        { href: "/chat", label: "Chat" },
        { href: "/journal", label: "Journal" },
        { href: "/assessment", label: "Assessment" },
        { href: "/appointment", label: "Appointments" },
        { href: "/wellness", label: "Wellness" },
        { href: "/profile", label: "Profile" },
      ]
    : [
        { href: "/", label: "Home" },
        { href: "/auth/login", label: "Login" },
        { href: "/auth/register", label: "Register" },
      ];

  return (
    <>
      <nav className="w-full bg-white/80 backdrop-blur-sm shadow-soft sticky top-0 z-50 border-b border-beige/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/" className="flex items-center space-x-2 group">
              <Heart className="h-6 w-6 text-softbrown group-hover:text-bluegrey transition-smooth" />
              <span className="text-xl font-semibold font-serif text-textdark">
                Companion
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-6">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-2 rounded-soft text-sm font-medium transition-smooth ${
                    pathname === link.href
                      ? "text-bluegrey bg-beige/30"
                      : "text-textdark hover:bg-beige/20"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              {user && (
                <button
                  onClick={handleLogoutClick}
                  className="px-4 py-2 rounded-soft text-sm font-medium text-textdark hover:bg-pastelPink/30 transition-smooth"
                >
                  Logout
                </button>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2 rounded-soft text-textdark hover:bg-beige/20 transition-smooth"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>

          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <div className="md:hidden py-4 space-y-2 fade-in">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block px-4 py-2 rounded-soft text-sm font-medium transition-smooth ${
                    pathname === link.href
                      ? "text-bluegrey bg-beige/30"
                      : "text-textdark hover:bg-beige/20"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              {user && (
                <button
                  onClick={() => {
                    handleLogoutClick();
                    setMobileMenuOpen(false);
                  }}
                  className="block w-full text-left px-4 py-2 rounded-soft text-sm font-medium text-textdark hover:bg-pastelPink/30 transition-smooth"
                >
                  Logout
                </button>
              )}
            </div>
          )}
        </div>
      </nav>

      {/* First-logout feedback modal */}
      {showFeedbackModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-md rounded-soft bg-white p-5 shadow-large space-y-3">
            <h2 className="text-lg font-serif font-semibold text-textdark">
              Before you go…
            </h2>
            <p className="text-xs text-textdark/70">
              This is your first time logging out on this device. If you have a
              few seconds, a quick feedback really helps improve Companion.
            </p>

            <FeedbackForm onSubmitted={handleFeedbackDone} />

            <div className="flex justify-end">
              <button
                className="text-xs text-textdark/60 hover:text-textdark mt-1"
                onClick={handleFeedbackDone}
              >
                Skip and logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

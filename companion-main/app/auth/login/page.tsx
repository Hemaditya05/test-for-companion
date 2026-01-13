// app/auth/login/page.tsx
"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { setAuthCookie } from "@/lib/authHelper";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Use client-side auth which auto-sets cookies
      console.log("[Login] Starting signInWithPassword...");
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error("[Login] Auth error:", error);
        alert(error.message);
        setIsSubmitting(false);
        return;
      }

      if (!data.user || !data.session) {
        console.error("[Login] No user or session returned");
        alert("Login failed. No user returned.");
        setIsSubmitting(false);
        return;
      }

      console.log("[Login] User logged in:", data.user.id);
      console.log("[Login] Session tokens available");

      // Manually set cookies so server-side auth works
      const success = await setAuthCookie(
        data.session.access_token,
        data.session.refresh_token
      );

      if (!success) {
        console.error("[Login] Failed to set auth cookies");
        alert("Failed to set session cookies. Please try again.");
        setIsSubmitting(false);
        return;
      }

      // Wait for cookies to propagate
      await new Promise((resolve) => setTimeout(resolve, 500));

      console.log("[Login] Redirecting to dashboard...");
      // Redirect to dashboard
      router.push("/dashboard");
    } catch (err: any) {
      console.error("Login error:", err);
      alert(err?.message || "Failed to login");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-white/90 rounded-soft shadow-medium p-8 border border-beige/40">
        <h1 className="text-2xl font-serif font-semibold text-textdark mb-2 text-center">
          Welcome Back
        </h1>
        <p className="text-textdark/70 text-sm mb-6 text-center">
          Sign in to continue your wellness journey
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-textdark/70 mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-soft bg-cream border border-beige/60 focus:outline-none focus:ring-2 focus:ring-bluegrey/30 text-sm text-textdark"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-textdark/70 mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-soft bg-cream border border-beige/60 focus:outline-none focus:ring-2 focus:ring-bluegrey/30 text-sm text-textdark"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 mt-6 rounded-soft bg-bluegrey text-white 
                      hover:bg-bluegrey/90 transition-smooth font-medium shadow-soft"
          >

            {isSubmitting ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-textdark/70">
          Don&apos;t have an account?{" "}
          <button
            type="button"
            onClick={() => router.push("/auth/register")}
            className="text-bluegrey underline-offset-2 hover:underline"
          >
            Sign up
          </button>
        </p>
      </div>
    </div>
  );
}

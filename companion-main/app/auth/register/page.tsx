"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { setAuthCookie } from "@/lib/authHelper";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRegister(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    try {
      console.log("[Register] Creating user with Supabase…");

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        console.error("[Register] Auth error:", error);
        alert(error.message);
        return;
      }

      if (!data.user) {
        console.error("[Register] No user returned from signUp");
        alert("Unexpected error creating account.");
        return;
      }

      const user = data.user;
      console.log("[Register] User created:", user.id);

      // Create profile record (same as before)
      await supabase.from("profiles").insert({
        id: user.id,
        full_name: fullName,
        email: email,
        phone: phone,
      });

      // If Supabase returns a session (email-confirmation disabled),
      // immediately set httpOnly cookies so API routes see the user.
      if (data.session) {
        const accessToken = data.session.access_token;
        const refreshToken = data.session.refresh_token;

        const success = await setAuthCookie(accessToken, refreshToken);

        if (!success) {
          console.error("[Register] Failed to set auth cookies");
          alert(
            "Your account was created, but we couldn’t start your session automatically. Please sign in again."
          );
          router.push("/auth/login");
          return;
        }

        console.log("[Register] Cookies set successfully");

        // Give cookies a moment to propagate
        await new Promise((resolve) => setTimeout(resolve, 500));

        alert("Account created successfully!");
        router.push("/dashboard");
      } else {
        // If no session (e.g. email-confirmation flow enabled)
        alert(
          "Account created! Please check your email to verify your account, then sign in."
        );
        router.push("/auth/login");
      }
    } catch (err: any) {
      console.error("[Register] Unexpected error:", err);
      alert(err?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-cream flex justify-center items-center px-4">
      <div className="bg-white shadow-xl rounded-xl p-10 max-w-md w-full">
        <h1 className="text-3xl font-serif font-semibold text-center mb-2">
          Create your Companion account
        </h1>
        <p className="text-center text-textdark/60 mb-8">
          Join and start tracking your mental wellness.
        </p>

        <form onSubmit={handleRegister} className="space-y-6">
          <div>
            <label className="block font-medium text-sm mb-1">Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border bg-cream"
              required
            />
          </div>

          <div>
            <label className="block font-medium text-sm mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border bg-cream"
              placeholder="+91 98765 43210"
            />
          </div>

          <div>
            <label className="block font-medium text-sm mb-1">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border bg-cream"
              required
            />
          </div>

          <div>
            <label className="block font-medium text-sm mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border bg-cream"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-bluegrey text-white py-3 rounded-lg font-medium disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Sign Up"}
          </button>
        </form>

        <p className="text-center text-sm text-textdark/60 mt-4">
          Already have an account?{" "}
          <a href="/auth/login" className="text-bluegrey underline">
            Sign in
          </a>
        </p>
      </div>
    </div>
  );
}

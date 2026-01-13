"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export default function AuthTestPage() {
  const [authStatus, setAuthStatus] = useState<any>(null);
  const [email, setEmail] = useState("test@example.com");
  const [password, setPassword] = useState("password123");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  async function checkAuthStatus() {
    try {
      const res = await fetch("/api/test-auth");
      const data = await res.json();
      setAuthStatus(data);
      console.log("[Test Page] Auth status:", data);
    } catch (err) {
      console.error("Error checking auth:", err);
    }
  }

  async function handleLogin() {
    setLoading(true);
    try {
      console.log("[Test Page] Attempting login with:", email);
      
      // Import supabase dynamically
      const { supabase } = await import("@/lib/supabaseClient");
      const { setAuthCookie } = await import("@/lib/authHelper");

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error("[Test Page] Login error:", error);
        alert("Login error: " + error.message);
        setLoading(false);
        return;
      }

      console.log("[Test Page] Login successful, user:", data.user?.id);
      console.log("[Test Page] Session tokens:", {
        accessToken: data.session?.access_token ? "EXISTS" : "MISSING",
        refreshToken: data.session?.refresh_token ? "EXISTS" : "MISSING",
      });

      // Set cookies
      const success = await setAuthCookie(
        data.session!.access_token,
        data.session!.refresh_token
      );

      if (success) {
        console.log("[Test Page] Cookies set successfully");
        alert("Login successful! Cookies set.");
        
        // Check again
        await new Promise(r => setTimeout(r, 500));
        checkAuthStatus();
      } else {
        alert("Failed to set cookies");
      }
    } catch (err) {
      console.error("[Test Page] Error:", err);
      alert("Error: " + String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-cream p-8">
      <div className="max-w-2xl mx-auto space-y-8">
        <h1 className="text-3xl font-bold text-textdark">Auth Test Page</h1>

        {/* Auth Status */}
        <div className="bg-white rounded-soft p-6 shadow-soft border border-beige/40">
          <h2 className="text-xl font-semibold text-textdark mb-4">Current Auth Status</h2>
          {authStatus ? (
            <div className="space-y-2 font-mono text-sm">
              <div>
                Status:{" "}
                <span
                  className={
                    authStatus.status === "AUTHENTICATED"
                      ? "text-green-600 font-bold"
                      : "text-red-600 font-bold"
                  }
                >
                  {authStatus.status}
                </span>
              </div>
              <div>Access Token: {authStatus.hasAccessToken ? "✓ YES" : "✗ NO"}</div>
              <div>Refresh Token: {authStatus.hasRefreshToken ? "✓ YES" : "✗ NO"}</div>
            </div>
          ) : (
            <p>Loading...</p>
          )}
          <button
            onClick={checkAuthStatus}
            className="mt-4 px-4 py-2 bg-bluegrey text-white rounded-soft hover:bg-bluegrey/90"
          >
            Refresh Status
          </button>
        </div>

        {/* Login Form */}
        <div className="bg-white rounded-soft p-6 shadow-soft border border-beige/40">
          <h2 className="text-xl font-semibold text-textdark mb-4">Quick Login Test</h2>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-textdark mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-soft bg-cream border border-beige/60 focus:outline-none focus:ring-2 focus:ring-bluegrey/30"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-textdark mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-soft bg-cream border border-beige/60 focus:outline-none focus:ring-2 focus:ring-bluegrey/30"
              />
            </div>
            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full px-4 py-2 bg-bluegrey text-white rounded-soft hover:bg-bluegrey/90 disabled:opacity-50"
            >
              {loading ? "Logging in..." : "Login & Set Cookies"}
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="bg-pastelBlue/20 rounded-soft p-6 border border-pastelBlue/40">
          <h2 className="text-lg font-semibold text-textdark mb-3">How This Works</h2>
          <ol className="space-y-2 text-sm text-textdark/80 list-decimal list-inside">
            <li>Enter test credentials and click "Login & Set Cookies"</li>
            <li>Check the console for login logs</li>
            <li>After successful login, auth status should show "AUTHENTICATED"</li>
            <li>Now you can try <Link href="/chat" className="text-bluegrey underline">Chat</Link> or <Link href="/journal" className="text-bluegrey underline">Journal</Link></li>
          </ol>
        </div>

        {/* Links */}
        <div className="flex gap-4">
          <Link href="/auth/login" className="px-4 py-2 bg-bluegrey text-white rounded-soft hover:bg-bluegrey/90">
            Go to Login Page
          </Link>
          <Link href="/chat" className="px-4 py-2 bg-bluegrey text-white rounded-soft hover:bg-bluegrey/90">
            Go to Chat
          </Link>
          <Link href="/journal" className="px-4 py-2 bg-bluegrey text-white rounded-soft hover:bg-bluegrey/90">
            Go to Journal
          </Link>
        </div>
      </div>
    </div>
  );
}

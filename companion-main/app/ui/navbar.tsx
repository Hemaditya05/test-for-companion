"use client";

import Link from "next/link";
import { useState, useEffect } from "react";

export default function Navbar() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    async function loadUser() {
      const res = await fetch("/api/auth/user", {
        credentials: "include",
      });
      const data = await res.json();
      setUser(data.user);
    }
    loadUser();
  }, []);

  return (
    <nav className="w-full bg-white shadow p-4 flex justify-between">
      <Link href="/" className="font-bold text-xl">
        Companion
      </Link>

      <div className="flex gap-4">
        {user ? (
          <>
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/chat">Chat</Link>
            <Link href="/journal">Journal</Link>
            <Link href="/mood">Mood</Link>
            <Link href="/wellness">Wellness</Link>
            <Link href="/settings">Settings</Link>
          </>
        ) : (
          <>
            <Link href="/auth/login">Login</Link>
            <Link href="/auth/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

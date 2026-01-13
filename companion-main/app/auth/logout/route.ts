// app/auth/logout/route.ts
import { NextResponse } from "next/server";

export const runtime = "nodejs";

/**
 * We handle Supabase sign-out on the client (Navbar).
 * This route only exists so that if something calls /auth/logout,
 * it responds cleanly without breaking the build.
 */
export async function POST() {
  return NextResponse.json({ ok: true });
}

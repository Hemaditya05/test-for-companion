// app/api/feedback/route.ts
/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const { rating, message } = await req.json();

    const supabase = supabaseServer();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      );
    }

    const { error } = await supabase.from("feedback").insert({
      user_id: user.id,
      rating: rating ?? null,
      message: message ?? "",
    });

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("[POST /api/feedback] error:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to submit feedback" },
      { status: 500 }
    );
  }
}

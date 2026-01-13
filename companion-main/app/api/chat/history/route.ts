// app/api/chat/history/route.ts
import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";

export const runtime = "nodejs";

// GET /api/chat/history?sessionId=...
export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const sessionId = url.searchParams.get("sessionId");

    if (!sessionId) {
      return NextResponse.json(
        { error: "Missing sessionId" },
        { status: 400 }
      );
    }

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

    const { data, error } = await supabase
      .from("chat_messages")
      .select("id, role, content, created_at, session_id,emotion")
      .eq("user_id", user.id)
      .eq("session_id", sessionId)
      .order("created_at", { ascending: true });

    if (error) throw error;

    // shape matches ChatMessage in ChatWindow
    return NextResponse.json({ messages: data ?? [] });
  } catch (err: any) {
    console.error("[GET /api/chat/history] error:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to load history" },
      { status: 500 }
    );
  }
}

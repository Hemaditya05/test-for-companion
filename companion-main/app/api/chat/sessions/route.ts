// app/api/chat/sessions/route.ts
import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";

export const runtime = "nodejs";

// GET  /api/chat/sessions  -> list chats for current user
export async function GET() {
  try {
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
      .from("chat_sessions")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return NextResponse.json({ sessions: data ?? [] });
  } catch (err: any) {
    console.error("[GET /api/chat/sessions] error:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to load sessions" },
      { status: 500 }
    );
  }
}

// POST /api/chat/sessions  -> create new chat
export async function POST(req: Request) {
  try {
    const { title } = await req.json().catch(() => ({} as any));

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

    const chatTitle = title || "New chat";

    const { data, error } = await supabase
      .from("chat_sessions")
      .insert({
        user_id: user.id,
        title: chatTitle,
      })
      .select("*")
      .single();

    if (error) throw error;

    return NextResponse.json({ session: data });
  } catch (err: any) {
    console.error("[POST /api/chat/sessions] error:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to create session" },
      { status: 500 }
    );
  }
}

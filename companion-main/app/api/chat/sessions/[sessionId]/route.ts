/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";

export const runtime = "nodejs";

// DELETE  /api/chat/sessions/:sessionId  -> delete chat + its messages
export async function DELETE(
  _req: Request,
  { params }: { params: { sessionId: string } }
) {
  try {
    const { sessionId } = params;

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

    // ensure session belongs to this user
    const { data: sessionRow, error: sessionError } = await supabase
      .from("chat_sessions")
      .select("id, user_id")
      .eq("id", sessionId)
      .single();

    if (sessionError || !sessionRow || sessionRow.user_id !== user.id) {
      return NextResponse.json(
        { error: "Session not found" },
        { status: 404 }
      );
    }

    // delete messages first
    await supabase
      .from("chat_messages")
      .delete()
      .eq("session_id", sessionId);

    // delete session
    const { error: deleteError } = await supabase
      .from("chat_sessions")
      .delete()
      .eq("id", sessionId);

    if (deleteError) throw deleteError;

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("[DELETE /api/chat/sessions/:id] error:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to delete session" },
      { status: 500 }
    );
  }
}

// PATCH /api/chat/sessions/:sessionId  -> rename chat
export async function PATCH(
  req: Request,
  { params }: { params: { sessionId: string } }
) {
  try {
    const { sessionId } = params;
    const { title } = await req.json().catch(() => ({} as any));

    if (!title || !title.trim()) {
      return NextResponse.json(
        { error: "Title is required" },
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
      .from("chat_sessions")
      .update({ title: title.trim() })
      .eq("id", sessionId)
      .eq("user_id", user.id)
      .select("*")
      .single();

    if (error) throw error;

    return NextResponse.json({ session: data });
  } catch (err: any) {
    console.error("[PATCH /api/chat/sessions/:id] error:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to rename session" },
      { status: 500 }
    );
  }
}

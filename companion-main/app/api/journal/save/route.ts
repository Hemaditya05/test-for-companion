/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const supabase = supabaseServer();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user?.id) {
      console.error("[journal/save] auth error:", userError);
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      );
    }

    const body = await req.json();

    const {
      title,
      content,
      moodSummary,
      doodleImage,
      doodleAfterImage,
      doodleMode,
      doodleMood,
      doodlePrompt,
    } = body;

    const isDoodle = doodleImage || doodleAfterImage;

    const payload: any = {
      user_id: user.id,
      title: title ?? null,
      content: content ?? null,
      mood_summary: moodSummary ?? null,
      doodle_image: doodleImage ?? null,
      doodle_after_image: doodleAfterImage ?? null,
      doodle_mood: doodleMood ?? null,
      doodle_prompt: doodlePrompt ?? null,
      entry_type: isDoodle
        ? doodleMode === "pair"
          ? "doodle-pair"
          : "doodle-single"
        : "text",
    };

    const { data, error } = await supabase
      .from("journals")
      .insert(payload)
      .select()
      .single();

    if (error) {
      console.error("[journal/save] insert error:", error);
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, journal: data });
  } catch (err: any) {
    console.error("[journal/save] exception:", err);
    return NextResponse.json(
      { error: err.message || "Unknown error" },
      { status: 500 }
    );
  }
}

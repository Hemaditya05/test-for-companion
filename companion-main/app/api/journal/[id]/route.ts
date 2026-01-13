/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";

export const runtime = "nodejs";

async function getUserOr401() {
  const supabase = supabaseServer();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user?.id) {
    console.error("[journal/:id] auth error:", error);
    return {
      supabase,
      user: null as any,
      errorResponse: NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      ),
    };
  }

  return { supabase, user, errorResponse: null as any };
}

// ----------------- DELETE /api/journal/:id -----------------
export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const { supabase, user, errorResponse } = await getUserOr401();
  if (!user) return errorResponse;

  const { data, error: dbError } = await supabase
    .from("journals")
    .delete()
    .eq("id", params.id)
    .eq("user_id", user.id)
    .select()
    .single();

  if (dbError) {
    console.error("[journal/:id] delete error:", dbError);
    return NextResponse.json(
      { error: dbError.message },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true, journal: data });
}

// ----------------- PUT /api/journal/:id -----------------
export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  const { supabase, user, errorResponse } = await getUserOr401();
  if (!user) return errorResponse;

  const body = await req.json();

  const {
    title,
    content,
    doodleImage,
    doodleAfterImage,
    doodleMode,
    doodleMood,
    doodlePrompt,
  } = body;

  const updates: any = {};

  if (title !== undefined) updates.title = title;
  if (content !== undefined) updates.content = content;
  if (doodleImage !== undefined) updates.doodle_image = doodleImage;
  if (doodleAfterImage !== undefined)
    updates.doodle_after_image = doodleAfterImage;
  if (doodleMood !== undefined) updates.doodle_mood = doodleMood;
  if (doodlePrompt !== undefined) updates.doodle_prompt = doodlePrompt;

  // decide entry type
  if (doodleMode === "single") {
    updates.entry_type = "doodle-single";
  } else if (doodleMode === "pair") {
    updates.entry_type = "doodle-pair";
  } else if (title !== undefined || content !== undefined) {
    updates.entry_type = "text";
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json(
      { error: "Nothing to update" },
      { status: 400 }
    );
  }

  const { data, error: dbError } = await supabase
    .from("journals")
    .update(updates)
    .eq("id", params.id)
    .eq("user_id", user.id)
    .select()
    .single();

  if (dbError) {
    console.error("[journal/:id] update error:", dbError);
    return NextResponse.json(
      { error: dbError.message },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true, journal: data });
}

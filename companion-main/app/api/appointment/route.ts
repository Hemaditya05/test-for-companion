import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";

export async function POST(req: Request) {
  try {
    const { date, time } = await req.json();

    if (!date || !time) {
      return NextResponse.json({ error: "Missing date or time" }, { status: 400 });
    }

    // Get logged-in user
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

    // Save appointment
    const { data, error } = await supabase.from("appointments").insert({
      user_id: user.id,
      date,
      time,
      status: "booked",
    }).select().single();

    if (error) {
      console.error("DB ERROR:", error);
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    // Optional: EMAIL NOTIFICATION using Supabase built-in email
    await supabase.from("messages").insert({
      user_id: user.id,
      message: `📅 New appointment booked on ${date} at ${time}`,
    });

    return NextResponse.json({ success: true, appointment: data });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Internal server error" },
      { status: 500 }
    );
  }
}

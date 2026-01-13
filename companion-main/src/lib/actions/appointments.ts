// src/lib/actions/appointments.ts
/* Server-side helpers for appointments */

import { supabaseServer } from "@/lib/supabaseServer";

// Minimal Appointment type matching our Supabase table structure
export type Appointment = {
  id: string;
  user_id: string;
  date: string;         // e.g., "2025-11-29"
  time: string;         // e.g., "10:30", "18:00"
  status: string;       // e.g., "scheduled" | "cancelled"
  notes?: string | null;
  created_at?: string;
};

/**
 * Create a new appointment for a user.
 */
export async function createAppointment(
  userId: string,
  date: string,
  time: string,
  notes?: string
): Promise<Appointment> {
  const supabase = supabaseServer();

  const { data, error } = await supabase
    .from("appointments")
    .insert({
      user_id: userId,
      date,
      time,
      notes: notes ?? null,
      status: "scheduled",
    })
    .select("*")
    .single();

  if (error) {
    console.error("[createAppointment] error:", error);
    throw error;
  }

  return data as Appointment;
}

/**
 * List all appointments for a user (past + upcoming).
 */
export async function listAppointments(
  userId: string
): Promise<Appointment[]> {
  const supabase = supabaseServer();

  const { data, error } = await supabase
    .from("appointments")
    .select("*")
    .eq("user_id", userId)
    .order("date", { ascending: true })
    .order("time", { ascending: true });

  if (error) {
    console.error("[listAppointments] error:", error);
    throw error;
  }

  return (data ?? []) as Appointment[];
}

"use server";

import { supabaseServer } from "@/lib/supabaseServer";

export interface WellnessActivity {
  id: string;
  title: string;
  description: string;
  type: string; // e.g. "CBT", "DBT", "breathing"
  created_at: string;
  user_id?: string | null;
}

/**
 * List wellness activities (global, not user-specific)
 */
export async function listWellnessActivities(
  limit = 20
): Promise<WellnessActivity[]> {
  const supabase = supabaseServer();

  const { data, error } = await supabase
    .from("wellness_activities")
    .select("*")
    .order("created_at", { ascending: true })
    .limit(limit);

  if (error) {
    console.error("[listWellnessActivities] error:", error);
    throw new Error(error.message);
  }

  return (data as WellnessActivity[]) ?? [];
}

/**
 * Get a single wellness activity by id
 */
export async function getWellnessActivityById(
  id: string
): Promise<WellnessActivity | null> {
  const supabase = supabaseServer();

  const { data, error } = await supabase
    .from("wellness_activities")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("[getWellnessActivityById] error:", error);
    throw new Error(error.message);
  }

  return (data as WellnessActivity) ?? null;
}

/**
 * (Optional admin) Create a new wellness activity
 */
export async function createWellnessActivity(input: {
  title: string;
  description: string;
  type: string;
}): Promise<WellnessActivity> {
  const supabase = supabaseServer();

  const { data, error } = await supabase
    .from("wellness_activities")
    .insert({
      title: input.title,
      description: input.description,
      type: input.type,
    })
    .select("*")
    .single();

  if (error) {
    console.error("[createWellnessActivity] error:", error);
    throw new Error(error.message);
  }

  return data as WellnessActivity;
}

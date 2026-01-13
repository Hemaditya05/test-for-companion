// src/lib/actions/assessments.ts
/* Server-side helpers for assessments */

import { supabaseServer } from "@/lib/supabaseServer";

// Minimal Assessment type matching your Supabase table
export type Assessment = {
  id: string;
  user_id: string;
  score: number;
  created_at: string;
};

/**
 * Create a new assessment for a user.
 */
export async function createAssessment(
  userId: string,
  score: number
): Promise<Assessment> {
  const supabase = supabaseServer();

  const { data, error } = await supabase
    .from("assessments")
    .insert({
      user_id: userId,
      score,
    })
    .select("*")
    .single();

  if (error) {
    console.error("[createAssessment] error:", error);
    throw error;
  }

  return data as Assessment;
}

/**
 * List assessments for a user (latest first).
 */
export async function listAssessments(
  userId: string
): Promise<Assessment[]> {
  const supabase = supabaseServer();

  const { data, error } = await supabase
    .from("assessments")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[listAssessments] error:", error);
    throw error;
  }

  return (data ?? []) as Assessment[];
}

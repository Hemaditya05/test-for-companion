"use server";

import { supabaseServer } from "@/lib/supabaseServer";

export interface Journal {
  id: string;
  user_id: string;
  title: string;
  content: string;
  mood_summary?: string | null;
  created_at: string;
  updated_at?: string | null;
}

/**
 * Create a new journal entry for a user
 */
export async function createJournal(
  userId: string,
  input: {
    title: string;
    content: string;
    mood_summary?: string | null;
  }
): Promise<Journal> {
  const supabase = supabaseServer();

  const { data, error } = await supabase
    .from("journals")
    .insert({
      user_id: userId,
      title: input.title,
      content: input.content,
      mood_summary: input.mood_summary ?? null,
    })
    .select("*")
    .single();

  if (error) {
    console.error("[createJournal] error:", error);
    throw new Error(error.message);
  }

  return data as Journal;
}

/**
 * Get a single journal by id, ensuring it belongs to this user
 */
export async function getJournalById(
  userId: string,
  journalId: string
): Promise<Journal | null> {
  const supabase = supabaseServer();

  const { data, error } = await supabase
    .from("journals")
    .select("*")
    .eq("id", journalId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("[getJournalById] error:", error);
    throw new Error(error.message);
  }

  return (data as Journal) ?? null;
}

/**
 * List journals for a user (most recent first)
 */
export async function listJournalsForUser(
  userId: string,
  limit = 20
): Promise<Journal[]> {
  const supabase = supabaseServer();

  const { data, error } = await supabase
    .from("journals")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("[listJournalsForUser] error:", error);
    throw new Error(error.message);
  }

  return (data as Journal[]) ?? [];
}

/**
 * Update a journal (only if it belongs to the user)
 */
export async function updateJournal(
  userId: string,
  journalId: string,
  updates: Partial<Pick<Journal, "title" | "content" | "mood_summary">>
): Promise<Journal> {
  const supabase = supabaseServer();

  const { data, error } = await supabase
    .from("journals")
    .update({
      ...updates,
    })
    .eq("id", journalId)
    .eq("user_id", userId)
    .select("*")
    .single();

  if (error) {
    console.error("[updateJournal] error:", error);
    throw new Error(error.message);
  }

  return data as Journal;
}

/**
 * Delete a journal entry (only if it belongs to the user)
 */
export async function deleteJournal(
  userId: string,
  journalId: string
): Promise<void> {
  const supabase = supabaseServer();

  const { error } = await supabase
    .from("journals")
    .delete()
    .eq("id", journalId)
    .eq("user_id", userId);

  if (error) {
    console.error("[deleteJournal] error:", error);
    throw new Error(error.message);
  }
}

/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";

export const runtime = "nodejs";

async function embedQuery(text: string) {
  const url = "https://umnqqdekwqqlqgqdpwtg.supabase.co/functions/v1/embed";

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
    },
    body: JSON.stringify({ text }),
  });

  const json = await res.json();

  if (!json.embedding) {
    console.error("Embedding error:", json);
    throw new Error("Embedding failed");
  }

  return json.embedding;
}

export async function POST(req: Request) {
  try {
    const { query, matchCount = 5 } = await req.json();

    if (!query) {
      return NextResponse.json({ error: "Missing query" }, { status: 400 });
    }

    const vector = await embedQuery(query);

    const supabase = supabaseServer();

    const { data, error } = await supabase.rpc("match_documents", {
      query_embedding: vector,
      match_count: matchCount,
    });

    if (error) {
      console.error("Search error:", error);
      throw error;
    }

    return NextResponse.json({ matches: data });

  } catch (err: any) {
    console.error("SEARCH ERROR:", err);
    return NextResponse.json(
      { error: err.message || "Search failed" },
      { status: 500 }
    );
  }
}

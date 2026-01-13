/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export const runtime = "nodejs";

async function embedText(text: string) {
  const url = "https://umnqqdekwqqlqgqdpwtg.supabase.co/functions/v1/embed";

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
    },
    body: JSON.stringify({ text }),
  });

  const json = await res.json();

  if (!json.embedding) {
    console.error("Embedding error:", json);
    throw new Error("Embedding failed");
  }

  return json.embedding; // 384-d embedding
}

function chunkText(text: string, size = 300) {
  const words = text.split(" ");
  const chunks: string[] = [];
  let current: string[] = [];

  for (const w of words) {
    current.push(w);
    if (current.join(" ").length >= size) {
      chunks.push(current.join(" "));
      current = [];
    }
  }

  if (current.length) chunks.push(current.join(" "));
  return chunks;
}

export async function POST(req: Request) {
  try {
    const { text } = await req.json();
    if (!text) {
      return NextResponse.json(
        { error: "Missing text" },
        { status: 400 }
      );
    }

    const chunks = chunkText(text);

    for (const chunk of chunks) {
      const vector = await embedText(chunk);

      const { error } = await supabaseAdmin.from("documents").insert({
        content: chunk,
        embedding: vector,
      });

      if (error) {
        console.error("DB insert error:", error);
        throw error;
      }
    }

    return NextResponse.json({
      success: true,
      chunks: chunks.length,
    });
  } catch (err: any) {
    console.error("INGEST ERROR:", err);
    return NextResponse.json(
      { error: err.message || "Ingest failed" },
      { status: 500 }
    );
  }
}

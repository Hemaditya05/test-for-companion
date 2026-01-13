/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";

export async function POST(req: Request) {
  try {
    // Check authentication
    const supabase = supabaseServer();
    const { data: { user }, error: userError } = await supabase.auth.getUser();

    console.log("[Journal Analyze] User check - ID:", user?.id, "Error:", userError?.message);

    if (!user) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      );
    }

    const { content } = await req.json();

    if (!content) {
      return NextResponse.json({ error: "Missing content" }, { status: 400 });
    }

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) throw new Error("Missing GROQ_API_KEY");

    const prompt = `Analyze this journal entry and provide:
1. A brief mood summary (2-3 sentences)
2. CBT reframing suggestions (2-3 practical suggestions)
3. Positive reinforcement (1-2 encouraging statements)

Journal entry: ${content}

Return a JSON object with: moodSummary, cbtSuggestions, positiveReinforcement.`;

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content: "You are a compassionate mental health companion. Provide supportive, practical insights.",
          },
          { role: "user", content: prompt },
        ],
        temperature: 0.7,
        max_tokens: 400,
      }),
    });

    const json = await response.json();
    const contentResponse = json?.choices?.[0]?.message?.content || "{}";

    try {
      const analysis = JSON.parse(contentResponse);
      return NextResponse.json({
        moodSummary: analysis.moodSummary || "Your emotions are valid and important.",
        cbtSuggestions: analysis.cbtSuggestions || "Consider reframing negative thoughts with evidence-based alternatives.",
        positiveReinforcement: analysis.positiveReinforcement || "You're taking positive steps by journaling.",
      });
    } catch {
      return NextResponse.json({
        moodSummary: "Your emotions are valid and important.",
        cbtSuggestions: "Consider reframing negative thoughts with evidence-based alternatives.",
        positiveReinforcement: "You're taking positive steps by journaling.",
      });
    }
  } catch (error: any) {
    console.error("Journal analysis error:", error);
    return NextResponse.json(
      { error: error.message || "Analysis failed" },
      { status: 500 }
    );
  }
}


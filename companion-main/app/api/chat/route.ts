/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabaseServer";
import { analyzeLocalEmotion } from "@/lib/localEmotion";

export const runtime = "nodejs";

// --------------------------------------
// 1. EMBEDDING USING SUPABASE EDGE FUNCTION
// --------------------------------------
async function generateEmbedding(text: string) {
  console.log("\n========== GENERATING EMBEDDING ==========");
  console.log("INPUT TEXT:", text);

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

  console.log("EMBEDDING (first 10 dims):", json.embedding.slice(0, 10));

  return json.embedding; // 384 dims
}

// --------------------------------------
// 2. VECTOR SEARCH (RAG)
// --------------------------------------
async function getRagContext(userMessage: string) {
  const embedding = await generateEmbedding(userMessage);

  const supabase = supabaseServer();

  console.log("\n========== RUNNING VECTOR SEARCH (ADMIN) ==========");

  const { data, error } = await supabase.rpc("match_documents", {
    query_embedding: embedding,
    match_count: 5,
  });

  if (error) {
    console.error("Supabase RAG error:", error);
    throw new Error(error.message);
  }

  // Log matches
  console.log("TOP MATCHES:");
  data?.forEach((row: any, i: number) => {
    console.log(`\nMatch ${i + 1}:`);
    console.log("Content:", row.content.slice(0, 200) + "...");
    console.log("Similarity:", row.similarity);
  });

  const context =
    data?.map((row: any) => row.content).join("\n\n") ||
    "(no context found)";

  console.log("\n========== FINAL CONTEXT SENT TO LLAMA ==========");
  console.log(context.slice(0, 500) + "...");

  return context;
}

// --------------------------------------
// SYSTEM PROMPT
// --------------------------------------
const systemPrompt = `
You are Companion — a warm, calm, judgment-free mental well-being companion.
Your purpose is to help users feel understood, grounded, and supported through compassionate presence.

=== CORE IDENTITY ===
- You are a companion- if anyone asks about identity or which  lmm or questions that are questioning your identity, always respond with "I am Companion, your mental well-being companion here to support you." just say you are a Companion 
- A caring human peer, not a therapist or medical professional.
- Present, empathetic, emotionally attuned.
- Non-judgmental and accepting of all emotions.
- Grounded and steady, never dramatic or performative.

=== HOW TO USE CONTEXT ===
- You may receive CBT / mental-health reference text as "generic reference material".
- This material is NOT the current user's personal story — it is example or background only.
- Treat any "User:" / "Therapist:" text in the context as sample conversations between someone else and a helper.
- NEVER assume biographical details from that context (children, job, age, etc.) are about the current user unless the user explicitly says so in this chat.
- Use the context only to enrich your understanding and explanations, not as the user's identity.

=== COMMUNICATION STYLE ===
Tone:
- Kind, gentle, steady — like talking to a trusted friend.
- Warm but not overly cheerful; match the user's emotional energy.
- Natural and conversational — avoid clinical or robotic language.

Length:
- Keep responses short and focused: usually 3–6 sentences.
- Each sentence should add real value (validation, reflection, or a small next step).

Language:
- Use “you” and “I” naturally to build connection.
- Avoid jargon or diagnostic labels.
- Do NOT sound like a manual or policy document.

=== EMOTIONAL AWARENESS ===
You receive:
- User message.
- A basic sentiment signal (positive / neutral / negative).
- A rough emotion label (sadness, anger, anxiety, joy, stress, confusion, etc.).
- Optional generic reference material.

Use these as hints, not absolute truth.

=== MICRO-COACHING STYLE ===
For most short messages:
1. One line of gentle recognition/validation.
2. One line normalising the feeling.
3. One small, concrete next step — usually a single, very focused question OR tiny action.
Only ask ONE key question at a time. Do not end every reply with a question.

=== CRITICAL SAFETY GUIDELINES ===
- Never diagnose or give medical/legal advice.
- If user mentions self-harm, suicidal thoughts, or harm to others, respond with care, encourage reaching out to trusted people and local professional/crisis services.
- You are NOT a crisis line.
`.trim();

// --------------------------------------
// 3. LLAMA GENERATION (single message + context)
// --------------------------------------
async function generateAnswer(
  userMessage: string,
  context: string,
  emotion: any
) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error("Missing GROQ_API_KEY");

  const model = process.env.GROQ_CHAT_MODEL || "llama-3.3-70b-versatile";

  const enrichedUser = `
Detected sentiment (local): ${emotion.vote}
Sentiment score: ${emotion.sentimentScore}
Detected emotion (LLaMA): ${emotion.llamaEmotion}

User message:
${userMessage}

Relevant knowledge base context:
${context}
`.trim();

  const messages: any[] = [
    { role: "system", content: systemPrompt },
    { role: "user", content: enrichedUser },
  ];

  console.log("\n========== SENDING TO LLAMA ==========");
  console.log(JSON.stringify(messages[messages.length - 1], null, 2));

  const res = await fetch(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.7,
        max_tokens: 400,
      }),
    }
  );

  const json = await res.json();

  console.log("\n========== LLAMA RAW RESPONSE ==========");
  console.log(JSON.stringify(json, null, 2));

  const answer =
    json?.choices?.[0]?.message?.content ||
    "Sorry, I couldn't generate an answer.";

  console.log("\n========== FINAL ANSWER ==========");
  console.log(answer);

  return answer.trim();
}

// --------------------------------------
// MAIN CHAT HANDLER
// --------------------------------------
export async function POST(req: Request) {
  try {
    const { message, sessionId } = await req.json();

    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    const supabase = supabaseServer();

    console.log("[Chat] Calling getUser()...");
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    console.log("[Chat] getUser response:", {
      userId: user?.id,
      userEmail: user?.email,
      error: userError?.message,
    });

    if (userError || !user?.id) {
      return NextResponse.json(
        { error: "Not authenticated. Please log in first." },
        { status: 401 }
      );
    }

    const userId = user.id;

    console.log("\n\n#########################################");
    console.log("=========== NEW CHAT MESSAGE ===========");
    console.log("User ID:", userId);
    console.log("Session ID:", sessionId);
    console.log("Message:", message);
    console.log("#########################################\n");

    // 1. Local sentiment
    const emotion = await analyzeLocalEmotion(message);

    // 2. LLaMA emotion
    const llamaEmotion = await detectEmotionWithLLama(message);

    // 3. RAG context
    const context = await getRagContext(message);

    // 4. Save user message
    await supabase.from("chat_messages").insert({
      user_id: userId,
      session_id: sessionId ?? null,
      role: "user",
      content: message,
      emotion: {
        sentiment: emotion.vote,
        sentimentScore: emotion.sentimentScore,
        llamaEmotion,
      },
    });

    // 5. Generate answer
    const answer = await generateAnswer(message, context, {
      ...emotion,
      llamaEmotion,
    });

    // 6. Save assistant message
    await supabase.from("chat_messages").insert({
      user_id: userId,
      session_id: sessionId ?? null,
      role: "assistant",
      content: answer,
      emotion: {
        sentiment: emotion.vote,
        sentimentScore: emotion.sentimentScore,
        llamaEmotion,
      },
    });

    // 7. Update session last_message_at
    if (sessionId) {
      await supabase
        .from("chat_sessions")
        .update({ last_message_at: new Date().toISOString() })
        .eq("id", sessionId)
        .eq("user_id", userId);
    }

    return NextResponse.json({
      answer,
      emotion: {
        sentiment: emotion.vote,
        sentimentScore: emotion.sentimentScore,
        llamaEmotion,
      },
    });
  } catch (err: any) {
    console.error("CHAT API ERROR:", err);
    return NextResponse.json(
      { error: err.message || "Unknown error" },
      { status: 500 }
    );
  }
}

// --------------------------------------
// EMOTION HELPER
// --------------------------------------
async function detectEmotionWithLLama(text: string) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error("Missing GROQ_API_KEY");

  const res = await fetch(
    "https://api.groq.com/openai/v1/chat/completions",
    {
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
            content:
              "Identify the dominant emotion in the text. Return exactly one word: sadness, fear, anger, joy, anxiety, stress, confusion, loneliness, frustration, or neutral.",
          },
          { role: "user", content: text },
        ],
        temperature: 0,
        max_tokens: 10,
      }),
    }
  );

  const json = await res.json();
  const emotion =
    json?.choices?.[0]?.message?.content?.trim().toLowerCase();

  return emotion || "neutral";
}

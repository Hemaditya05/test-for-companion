// src/lib/hfEmotion.ts

const HF_API_URL = "https://api-inference.huggingface.co/models";

export async function analyzeEmotion(text: string) {
  if (!process.env.HF_API_KEY) {
    throw new Error("Missing HF_API_TOKEN");
  }

  const model =
    process.env.HF_EMOTION_MODEL ||
    "j-hartmann/emotion-english-distilroberta-base";

  const res = await fetch(`${HF_API_URL}/${model}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.HF_API_TOKEN}`,
    },
    body: JSON.stringify({ inputs: text }),
  });

  const json = await res.json();

  // HF returns [[{label, score}, ...]]
  const first = Array.isArray(json) ? json[0] : [];
  const top = Array.isArray(first)
    ? [...first].sort((a, b) => b.score - a.score)[0]
    : null;

  return {
    raw: json,
    topLabel: top?.label || "unknown",
    topScore: top?.score || 0,
  };
}

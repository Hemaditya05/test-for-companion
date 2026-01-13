let analyzer: any = null;

async function getAnalyzer() {
  if (!analyzer) {
    // @ts-ignore - node-nlp doesn't have types
    const { SentimentAnalyzer } = await import("node-nlp");
    analyzer = new SentimentAnalyzer({ language: "en" });
  }
  return analyzer;
}

export async function analyzeLocalEmotion(text: string) {
  const analyzr = await getAnalyzer();
  const result = await analyzr.getSentiment(text);

  return {
    sentimentScore: result.score,        // numeric score
    vote: result.vote,                   // "positive" | "negative" | "neutral"
    positiveWords: result.positive,
    negativeWords: result.negative,
  };
}

/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require("fs");
const path = require("path");
const Papa = require("papaparse");
const fetch = require("node-fetch");

const API_URL = "http://localhost:3000/api/rag/ingest";

function loadCSV(filePath) {
  const csv = fs.readFileSync(filePath, "utf8");
  return Papa.parse(csv, { header: true }).data;
}

async function sendToAPI(content) {
  await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: content }),
  });
}


// RUN
async function processDataset() {
  const base = path.join(process.cwd(), "data");

  // Dataset 2
  const annotated = loadCSV(path.join(base, "cognitive_annotated.csv"));
  const therapist = loadCSV(path.join(base, "cognitive_therapist.csv"));

  for (const row of annotated) {
    const q = row["Patient Question"];
    if (q) {
      const content = `User: ${q}`;
      await sendToAPI(content);
    }
  }

  for (const row of therapist) {
    const q = row["Question"];
    const a = row["Answer"];
    if (q && a) {
      const content = `User: ${q}\nTherapist: ${a}`;
      await sendToAPI(content);
    }
  }

  // Dataset 4
  const faq = loadCSV(path.join(base, "mentalhealth_faq.csv"));
  for (const row of faq) {
    const q = row["Questions"];
    const a = row["Answers"];
    if (q && a) {
      const content = `Q: ${q}\nA: ${a}`;
      await sendToAPI(content);
    }
  }

  // Dataset 5
  const cbt = loadCSV(path.join(base, "caiti_cbt.csv"));
  for (const row of cbt) {
    const text = Object.values(row).join("\n");
    if (text.trim()) {
      const content = `CBT Dialogue:\n${text}`;
      await sendToAPI(content);
    }
  }

  console.log("Ingestion complete with REAL Supabase embeddings.");
}

processDataset();

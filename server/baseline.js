// baseline.js: the naive version. Sends the WHOLE knowledge base every time.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

export function loadKb() {
  const kbDir = path.resolve(__dirname, "../kb");
  const files = fs.readdirSync(kbDir).sort();
  return files
    .map((f) => fs.readFileSync(path.join(kbDir, f), "utf-8"))
    .join("\n");
}

const SYSTEM_PROMPT = `You are Brew Buddy, the friendly assistant for Daily Brew coffee.
Answer ONLY using the knowledge base below. If the answer is not in it, say you are not sure and offer to connect the customer to the support team.
Never give medical advice.

KNOWLEDGE BASE:
{kb}
`;

export async function callLlm(system, user) {
  const response = await ai.models.generateContent({
    model: MODEL,
    contents: user,
    config: {
      systemInstruction: system,
      temperature: 0.2
    }
  });

  const text = response.text || "";
  const usage = response.usageMetadata || {};
  const inputTokens = usage.promptTokenCount || 0;
  const outputTokens = usage.candidatesTokenCount || 0;

  return { text, inputTokens, outputTokens };
}

export async function answerBaseline(question) {
  const kb = loadKb();
  const start = Date.now();
  const { text, inputTokens, outputTokens } = await callLlm(
    SYSTEM_PROMPT.replace("{kb}", kb),
    question
  );
  const latencyS = Number(((Date.now() - start) / 1000).toFixed(2));

  return {
    question,
    answer: text,
    input_tokens: inputTokens,
    output_tokens: outputTokens,
    latency_s: latencyS
  };
}

// Run evaluation when executed directly: node baseline.js
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const qPath = path.resolve(__dirname, "../eval/questions.txt");
  const questions = fs
    .readFileSync(qPath, "utf-8")
    .split(/\r?\n/)
    .map((q) => q.trim())
    .filter(Boolean);

  const results = [];
  for (const q of questions) {
    console.log(`Evaluating: ${q}`);
    results.push(await answerBaseline(q));
  }

  const outPath = path.resolve(__dirname, "results_baseline.json");
  fs.writeFileSync(outPath, JSON.stringify(results, null, 2), "utf-8");
  console.log(`done: ${results.length} questions -> ${outPath}`);
}

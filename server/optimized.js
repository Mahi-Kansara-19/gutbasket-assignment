// optimized.js: Retrieval (top-3 KB entries) + Order-skip + MongoDB/in-memory cache.
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { callLlm } from "./baseline.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

// --- 1. MongoDB Cache Schema (with in-memory fallback) ---
const queryCacheSchema = new mongoose.Schema({
  normalizedQuestion: { type: String, required: true, unique: true, index: true },
  answer: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const QueryCache =
  mongoose.models.QueryCache || mongoose.model("QueryCache", queryCacheSchema);

const memoryCache = new Map();

function normalizeQuestion(q) {
  return q
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

async function getCachedAnswer(normalized) {
  if (mongoose.connection.readyState === 1) {
    const doc = await QueryCache.findOne({ normalizedQuestion: normalized }).lean();
    if (doc) return doc.answer;
  }
  return memoryCache.get(normalized) || null;
}

async function setCachedAnswer(normalized, answer) {
  memoryCache.set(normalized, answer);
  if (mongoose.connection.readyState === 1) {
    await QueryCache.updateOne(
      { normalizedQuestion: normalized },
      { $set: { answer, createdAt: new Date() } },
      { upsert: true }
    );
  }
}

// --- 2. Order-Status Skip (0 LLM tokens) ---
const ORDER_STATUS_PATTERNS = [
  /where is my (order|package)/i,
  /order hasn'?t arrived/i,
  /order status/i,
  /track (my )?order/i,
  /package hasn'?t arrived/i
];

function isOrderStatusQuestion(question) {
  return ORDER_STATUS_PATTERNS.some((re) => re.test(question));
}

const ORDER_HANDOVER_REPLY =
  "I'm sorry for the delay! Orders typically ship in 1–2 business days and deliver in 3–7 business days. Please share your order number, and I'll connect you with our support team right away.";

// --- 3. Lightweight Keyword + Hinglish Retrieval (top-3 KB entries) ---
const HINGLISH_SYNONYMS = {
  kitne: ["how", "long", "days", "last"],
  din: ["days", "last", "opened", "7"],
  chalega: ["last", "days", "opened", "storage"],
  kholne: ["opening", "opened", "after"],
  baad: ["after"],
  price: ["540", "570", "600", "249", "mrp"],
  kya: ["what", "price"],
  discount: ["offer", "code", "brew15", "15%"],
  milega: ["code", "offer", "discount"],
  sasta: ["discount", "offer", "code"]
};

function loadKbEntries() {
  const kbDir = path.resolve(__dirname, "../kb");
  return fs
    .readdirSync(kbDir)
    .sort()
    .map((file) => ({
      file,
      content: fs.readFileSync(path.join(kbDir, file), "utf-8")
    }));
}

function retrieveTopKb(question, topK = 3) {
  const entries = loadKbEntries();
  const rawTokens = normalizeQuestion(question).split(" ").filter((t) => t.length > 2);
  const expandedTokens = new Set(rawTokens);

  for (const tok of rawTokens) {
    if (HINGLISH_SYNONYMS[tok]) {
      HINGLISH_SYNONYMS[tok].forEach((syn) => expandedTokens.add(syn));
    }
  }

  const scored = entries.map((entry) => {
    const lower = entry.content.toLowerCase();
    let score = 0;
    for (const tok of expandedTokens) {
      if (lower.includes(tok)) score += 1;
    }
    return { ...entry, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const top = scored.filter((e) => e.score > 0).slice(0, topK);
  // If nothing matched, send top 1 entry so prompt stays minimal
  const selected = top.length > 0 ? top : scored.slice(0, 1);
  return selected.map((e) => e.content).join("\n");
}

const SYSTEM_PROMPT = `You are Brew Buddy, the friendly assistant for Daily Brew coffee.
Answer ONLY using the knowledge base below. If the answer is not in it, say you are not sure and offer to connect the customer to the support team.
Never give medical advice.

KNOWLEDGE BASE:
{kb}
`;

export async function answerOptimized(question) {
  const start = Date.now();
  const normalized = normalizeQuestion(question);

  // Check cache first
  const cached = await getCachedAnswer(normalized);
  if (cached) {
    return {
      question,
      answer: cached,
      input_tokens: 0,
      output_tokens: 0,
      latency_s: Number(((Date.now() - start) / 1000).toFixed(2)),
      source: "cache"
    };
  }

  // Skip LLM for order-status queries
  if (isOrderStatusQuestion(question)) {
    await setCachedAnswer(normalized, ORDER_HANDOVER_REPLY);
    return {
      question,
      answer: ORDER_HANDOVER_REPLY,
      input_tokens: 0,
      output_tokens: 0,
      latency_s: Number(((Date.now() - start) / 1000).toFixed(2)),
      source: "order-skip"
    };
  }

  // Retrieve top-3 relevant KB entries
  const relevantKb = retrieveTopKb(question, 3);
  const { text, inputTokens, outputTokens } = await callLlm(
    SYSTEM_PROMPT.replace("{kb}", relevantKb),
    question
  );

  await setCachedAnswer(normalized, text);

  return {
    question,
    answer: text,
    input_tokens: inputTokens,
    output_tokens: outputTokens,
    latency_s: Number(((Date.now() - start) / 1000).toFixed(2)),
    source: "retrieval+llm"
  };
}

// Run evaluation when executed directly: node optimized.js
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.env.MONGODB_URI) {
    try {
      await mongoose.connect(process.env.MONGODB_URI);
      console.log("Connected to MongoDB cache.");
    } catch (err) {
      console.warn("MongoDB connection failed, using in-memory cache:", err.message);
    }
  }

  const qPath = path.resolve(__dirname, "../eval/questions.txt");
  const questions = fs
    .readFileSync(qPath, "utf-8")
    .split(/\r?\n/)
    .map((q) => q.trim())
    .filter(Boolean);

  const results = [];
  for (const q of questions) {
    console.log(`Evaluating (optimized): ${q}`);
    results.push(await answerOptimized(q));
  }

  const outPath = path.resolve(__dirname, "results_optimized.json");
  fs.writeFileSync(outPath, JSON.stringify(results, null, 2), "utf-8");
  console.log(`done: ${results.length} questions -> ${outPath}`);

  if (mongoose.connection.readyState === 1) {
    await mongoose.disconnect();
  }
}

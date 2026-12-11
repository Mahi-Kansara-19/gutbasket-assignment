# Daily Brew — Gutbasket Take-Home Assignment

Full-stack solution for **Part A** (JSON-driven, mobile-first product page + date-controlled offer banner) and **Part B** (Brew Buddy AI assistant with retrieval, order-skip, and caching).

---

## Run in Under 5 Minutes

### 1. Environment Setup
Copy `.env.example` to `.env` in the root folder and add your keys:
```env
GEMINI_API_KEY=your_gemini_api_key_here
MONGODB_URI=your_mongodb_uri_here
```

### 2. Start Backend (`server/`)
```powershell
cd server
npm install
npm run dev
```
To run the Part B evaluation scripts:
```powershell
node baseline.js
node optimized.js
```

### 3. Start Frontend (`client/`)
```powershell
cd client
npm install
npm run dev
```
Open the Vite URL (usually `http://localhost:5173`) and resize to **375px** width to verify the mobile-first Part A layout.

---

## Part B: Brew Buddy Results (15-Question Eval)

| Version | Avg input tokens | Avg output tokens | Est. cost per 1,000 questions (₹) | Avg latency (s) | Good answers (out of 15) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Baseline** (`baseline.js`) | 952.1 | 39.5 | ₹14.15 | 2.21 | 15 / 15 |
| **Optimized** (`optimized.js`) | 216.5 | 33.5 | ₹4.47 | 2.08 | 15 / 15 |

### Cost Formula
Using Gemini 2.5 Flash standard rates (`$0.15 / 1M` input tokens, `$0.60 / 1M` output tokens) at `₹85 / USD`:
$$\text{Cost per 1,000 queries (₹)} = \left(\frac{\text{Avg Input} \times 0.15 + \text{Avg Output} \times 0.60}{1{,}000{,}000}\right) \times 1{,}000 \times 85$$

### Why These Optimizations?
1. **Top-3 Retrieval**: Sends only the 3 most relevant `/kb` entries (with Hinglish synonym support) instead of all 17 entries, cutting input tokens by **~77%**.
2. **Order-Status Skip**: Detects order-tracking queries via regex and returns a fixed support-handover message with **0 LLM tokens**.
3. **MongoDB + In-Memory Cache**: Caches normalized questions so repeated queries return in milliseconds with **0 LLM tokens**.

### Bonus: Supporting a Dubai Launch
Instead of duplicating `/kb` or React components, I would add a `region` config (`regions/in.json`, `regions/ae.json`) storing currency (`INR` / `AED`), delivery SLAs, and locale (`en` / `ar`). The retrieval layer would filter KB entries tagged with `region: "all"` or `region: "ae"`, and the system prompt would inject the customer's preferred language.

---

## Part A: Safe Live-Store Release (Bonus)
- **Preview & Testing**: Deploy to a staging/preview URL, test at **375px** mobile width, and test `offer-banner.json` with past, active, and future dates.
- **Instant Rollback**: Since product content and the offer banner live in JSON configs, we can disable a broken banner by setting `"enabled": false` in `offer-banner.json` or reverting the commit without touching React code.

---

## What I'd Do Next With Another Week
1. Add **vector embeddings** for `/kb` retrieval to handle broader paraphrasing and Hinglish variations.
2. Connect the **Brew Buddy** chat UI in `client/` directly to Express endpoints (`/api/chat`) backed by `optimized.js`.
3. Add automated **Vitest / Playwright** tests for date-boundary banner visibility and 375px layout regression.

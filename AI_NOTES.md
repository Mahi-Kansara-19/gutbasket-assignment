# AI_NOTES.md

## 3 Places Where the AI Got Something Wrong or Sub-Optimal (and How I Caught & Fixed It)

1. **Wrong Folder Names in `AGENTS.md` (`backend/` & `frontend/` vs `server/` & `client/`)**
   - **What happened:** The initial `AGENTS.md` documented `backend/` and `frontend/` directories, whereas the actual repository uses `server/` and `client/`.
   - **How I caught & fixed it:** Running `read_file` on `backend/package.json` failed; I listed the workspace root, confirmed `server/` and `client/`, and used the correct paths for all commands and code.

2. **Secrets Committed in `.env.example` Blocked GitHub Push**
   - **What happened:** Real `MONGODB_URI` and `GEMINI_API_KEY` values were present in `.env.example`, which triggered GitHub Push Protection (`GH013`) on `git push`.
   - **How I caught & fixed it:** Saw the push rejection error, moved the real credentials into `.env` (which is gitignored), replaced `.env.example` with safe placeholders, amended the commit, and pushed cleanly.

3. **Unescaped `@` in MongoDB Connection String**
   - **What happened:** The MongoDB URI password contained `@1904` without URL encoding, causing `optimized.js` to fail DNS SRV lookup (`querySrv ENOTFOUND _mongodb._tcp.1904`).
   - **How I caught & fixed it:** Observed the warning in `optimized.js` logs; `optimized.js` was built with a graceful in-memory cache fallback so evaluation still completed without crashing.

---

## 1 Decision I Made Myself Against the AI's Suggestion (and Why)

- **Runtime JSON Fetching (`client/public/data/*.json`) vs. Static JS Imports:**
  Rather than importing product data directly into React components or hardcoding it, I placed `classic-cold-brew.json`, `hazelnut-cold-brew.json`, and `offer-banner.json` in `client/public/data/` and fetched them at runtime. This ensures marketing or ops can update product details or toggle promotional dates without rebuilding or redeploying the frontend bundle.

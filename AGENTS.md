# AGENTS.md — Gutbasket Take-Home Assignment

## Project Context
This repository is a full-stack MERN solution for the Gutbasket Associate Software Engineer take-home assignment, covering:
- **Part A:** Reusable, mobile-first ecommerce product page template for Daily Brew Cold Brew products with a dynamic date-controlled offer banner.
- **Part B:** Brew Buddy AI customer-support assistant powered by the Google Gemini API, featuring a baseline implementation (`baseline.js`), an optimized retrieval + order-skip + MongoDB-cached implementation (`optimized.js`), and a 15-question evaluation suite.

## Folder Structure
```
gutbasket/
├── backend/            # Node.js + Express + Mongoose REST API
│   ├── controllers/    # Route handlers
│   ├── models/         # Mongoose schemas (e.g., query cache)
│   ├── routes/         # Express route definitions
│   ├── services/       # AI, retrieval, and caching logic
│   ├── baseline.js     # Faithful JS translation of baseline.py
│   ├── optimized.js    # Retrieval + order-skip + MongoDB cache
│   └── server.js       # Express app entry point
├── frontend/           # React + Vite + CSS client application
├── products/           # Part A JSON product & offer configs
├── kb/                 # Part B knowledge-base entries (individual files)
├── eval/               # Evaluation questions and expected criteria
├── ai-logs/            # Preserved AI coding-session transcripts
├── .env.example        # Environment variable template
├── .gitignore
├── AGENTS.md
├── AI_NOTES.md
└── README.md
```

## Technology Choices
- **Frontend:** React, Vite, JavaScript, plain CSS (mobile-first, starting at 375px).
- **Backend:** Node.js, Express.js, REST APIs.
- **Database:** MongoDB with Mongoose.
- **AI:** Google Gemini API via the official `@google/genai` JavaScript SDK.
- **Configuration:** JSON files for products, offer banner, and knowledge-base entries.

## Coding Conventions
- Use clean, readable, beginner-understandable JavaScript (ES Modules or consistent CommonJS — we use ES Modules `"type": "module"` in both `frontend` and `backend`).
- Use meaningful variable and function names; avoid unnecessary abstractions.
- Keep frontend and backend responsibilities strictly separate.
- Never hardcode product data, offer data, or API keys in JSX or source files.
- Validate all user inputs on the backend and handle API errors gracefully.

## Setup Instructions
1. Copy `.env.example` to `.env` in `backend/` (or root) and fill in `GEMINI_API_KEY` and `MONGODB_URI`.
2. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```
3. Install frontend dependencies:
   ```bash
   cd frontend
   npm install
   ```
4. Run backend (`npm run dev` or `npm start`) and frontend (`npm run dev`).

## Important Restrictions
- **No fabricated metrics:** Never fabricate tokens, latency, pricing, or accuracy numbers.
- **No hardcoded AI responses:** The chatbot UI must display real backend API responses.
- **No medical advice:** Brew Buddy must never give medical advice; for pregnancy, heart conditions, or medication questions, advise consulting a doctor.
- **Security:** Never expose `GEMINI_API_KEY` in frontend code or commit `.env` to Git.

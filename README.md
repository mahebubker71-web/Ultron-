# ULTRON AI

Mobile-first personal AI chat app. Phase 1 foundation uses Next.js App Router, TypeScript, Tailwind CSS, Gemini streaming through a server route, and browser speech recognition.

## Run locally

1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and set `GEMINI_API_KEY`.
4. Run `npm run dev` and open the local URL.

## Deploy

Import this repository into Vercel as a Next.js project. Add `GEMINI_API_KEY` in Vercel → Project → Settings → Environment Variables, then redeploy. Never put a real API key in frontend code or commit it to GitHub.

The existing root `index.html` is the earlier GitHub Pages prototype. GitHub Pages cannot run the Next.js API route; the Next.js app must be deployed to a server platform such as Vercel.

## Phase status

- Phase 1: Chat UI, streaming API route, Markdown, copy, stop/regenerate, theme toggle, browser voice input.
- Phase 2: Supabase authentication and persistent chat history.
- Phase 3: PDF/image upload and Hindi/English read-aloud.
- Phase 4: production deployment and security verification.

Before production, add authenticated per-user rate limiting and persistence; the initial Phase 1 API is a development foundation, not a finished multi-user production service.

# YouTube AI Knowledge Hub

An interactive dashboard for organizing, summarizing, and executing takeaways from YouTube tutorials and technical videos.

## Features

- **Grid Library & Split-Screen Theater Views**: Browse your video library with search, status, favorite, tag, and summary-format filters, or open the split-screen theater workspace alongside an embedded YouTube player.
- **Clickable `[MM:SS]` Timestamp Seeking**: Jump the inline YouTube player directly to referenced moments from any summary badge.
- **Multi-Format Summaries**: Organize summaries across six formats (`Actionable Advice`, `Quick TL;DR`, `Key Takeaways`, `Timestamped Breakdown`, `Step-by-Step Guide`, and `Targeted Q&A`).
- **Action Checklists & Scratchpad**: Track implementation tasks with per-video checklists, personal notes, and a code/prompt snippet scratchpad.
- **JSON Backup & Import**: Export your entire library to `.json` and restore or import backups anytime.
- **Optional Gemini AI Generation & Firestore Sync**: Generate structured summaries with Google Search grounding via the Gemini API, or run purely in-memory/paste mode with optional Firebase Firestore persistence.

## Tech Stack

- React 19
- Vite 8
- TypeScript 5.9
- Tailwind CSS v4
- Lucide React
- Firebase (Auth & Firestore, optional)

## Getting Started

```bash
npm install
npm run dev
```

Available scripts:

- `npm run dev` — Start the local Vite development server
- `npm run typecheck` — Run TypeScript typechecking (`tsc --noEmit`)
- `npm run build` — Typecheck and create the production bundle in `dist/`
- `npm run preview` — Preview the production build locally

## Optional Environment Configuration

The app works out of the box with pre-seeded sample videos, manual summary pasting, and JSON export/import. To enable in-app Gemini summary generation or Firestore cloud sync, copy `.env.example` to `.env.local` and fill in the optional variables:

```bash
cp .env.example .env.local
```

- `VITE_GEMINI_API_KEY` — Google Gemini API key used when generating summaries in AI mode
- `VITE_FIREBASE_CONFIG` — JSON-stringified Firebase web app configuration object for Firestore persistence
- `VITE_APP_ID` — Optional Firestore namespace (defaults to `yt-ai-summary-dashboard`)

## Project Structure

```text
.
├── .env.example
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── App.tsx                           # Entry wrapper re-exporting the dashboard
    ├── index.css                         # Tailwind CSS v4 setup
    ├── main.tsx                          # React root mount
    ├── vite-env.d.ts                     # Vite env & ambient global declarations
    └── youtube_ai_summary_dashboard.tsx  # Preserved initial dashboard component
```
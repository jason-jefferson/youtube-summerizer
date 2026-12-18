# YouTube AI Knowledge Hub

An interactive dashboard for organizing, summarizing, and executing takeaways from YouTube tutorials and technical videos.

## Key Features

- **Grid Library & Split-Screen Theater Views**: Browse saved videos with instant full-text search and multi-faceted filters (watch status, favorites, summary formats, `#Topic` tags), or open Theater Split-View alongside a sticky YouTube player.
- **Clickable `[MM:SS]` Timestamp Seeking**: Jump and play the embedded YouTube video directly at referenced timestamps from summaries or personal notes.
- **Multi-Format Summaries & Inline Editing**: Manage six summary formats (`Actionable Advice`, `Quick TL;DR`, `Key Takeaways`, `Timestamped Breakdown`, `Step-by-Step Guide`, `Targeted Q&A`) with inline Markdown editing and live preview.
- **Action Checklists & Code Scratchpad**: Track implementation tasks per video and store CLI commands, code snippets, or LLM system prompts with one-click copy.
- **Local Auto-Save & Validated JSON Backups**: Auto-saves to `localStorage` out of the box, supports `.json` file import/export with schema validation, and optionally syncs with Firebase Cloud Firestore.
- **Built-In Gemini AI & Settings**: Generate structured summaries with Google Search grounding using `.env.local` or browser-local Settings overrides, or paste summaries directly from external AI chats.

## Tech Stack

- React 19 + TypeScript 5.9 (strict mode)
- Vite 8 + Tailwind CSS v4
- Lucide React icons
- Vitest + React Testing Library + ESLint 10
- Optional Firebase Auth & Cloud Firestore

## Getting Started

```bash
npm install
npm run dev
```

Available scripts:

- `npm run dev` — Start the local Vite development server
- `npm run lint` — Run ESLint across TypeScript and React files
- `npm run typecheck` — Run strict TypeScript checking (`tsc --noEmit`)
- `npm test` — Run Vitest unit tests
- `npm run build` — Typecheck and bundle for production in `dist/`
- `npm run preview` — Preview the production build locally

## Optional Environment Configuration

The app works immediately with pre-seeded tutorial entries, `localStorage` auto-save, paste-mode summary import, and JSON backups. To configure optional Gemini AI generation or Firebase Firestore cloud sync via `.env.local`:

```bash
cp .env.example .env.local
```

- `VITE_GEMINI_API_KEY` — Google Gemini API key for in-app AI summary generation (can also be set temporarily in the in-app **Settings** modal)
- `VITE_GEMINI_MODEL` — Gemini model ID (defaults to `gemini-3-flash-preview`)
- `VITE_FIREBASE_CONFIG` — JSON-stringified Firebase web app config for optional Firestore sync
- `VITE_APP_ID` — Optional Firestore collection namespace (defaults to `yt-ai-summary-dashboard`)

## Project Structure

```text
.
├── .env.example
├── .github/workflows/ci.yml
├── docs/ARCHITECTURE.md       # Full architecture spec, data model & Cloud Run plan
├── eslint.config.js
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── vitest.config.ts
└── src/
    ├── App.tsx                # Top-level state & modal orchestration
    ├── components/            # Modular UI views, panels, renderer & modals
    ├── data/                  # Summary format definitions & seed videos
    ├── services/              # localStorage, Firestore sync, Gemini & OEmbed
    ├── types/                 # Strictly typed domain & UI models
    └── utils/                 # YouTube URL/timestamp, Markdown & JSON validation
```

For full feature specifications, the Video Data Model schema, and the future Cloud Run deployment checklist, see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
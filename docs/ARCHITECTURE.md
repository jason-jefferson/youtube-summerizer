# YouTube AI Knowledge Hub — Architecture & Specification

An interactive React + TypeScript web application designed to transform YouTube tutorials into a structured, actionable personal knowledge base. It combines an embedded YouTube player with multi-format AI summaries, inline Markdown editing, clickable `[MM:SS]` timestamp navigation, implementation checklists, and a code/prompt scratchpad.

---

## Core Features

### 1. Dual Workspace Views
* **Grid Library View (`src/components/GridLibraryView.tsx`):** Displays saved videos as visual cards with YouTube thumbnails (and resilient fallback placeholders for custom entries or missing thumbnails), watch status badges, favorite toggles, topic tags, saved summary format pills, and an action-item completion progress bar.
* **Split-Screen Theater Workspace (`src/components/TheaterWorkspace.tsx`):** Places a sticky embedded YouTube player on the left pane and a tabbed knowledge workspace on the right pane—allowing you to watch, seek, edit summaries, check off tasks, and take notes side by side.

### 2. Multi-Format AI Summaries & Inline Editing
Each video can store multiple distinct summary formats as switchable tabs (`src/data/summaryFormats.ts` & `src/components/SummaryPanel.tsx`):
* **Actionable Advice:** Concrete takeaways, frameworks, and immediate next steps.
* **Quick TL;DR:** High-level 60-second executive overview.
* **Key Takeaways:** Core concepts, mental models, and paradigm shifts.
* **Timestamped Breakdown:** Chronological chapter-by-chapter breakdown.
* **Step-by-Step Guide:** Sequential implementation workflow for technical tutorials and builds.
* **Targeted Q&A:** Answers to a specific question or angle you define.

Within Theater View, individual summary tabs support **Inline Summary Editing** (with Write / Preview mode toggling for live timestamp testing) as well as confirmed single-tab deletion.

### 3. Interactive Clickable Timestamps & Markdown Rendering
`RichSummaryRenderer` (`src/components/RichSummaryRenderer.tsx`) parses Markdown lines and fenced code blocks (` ``` `) while converting `[MM:SS]`, `(MM:SS)`, and `HH:MM:SS` markers outside code blocks into interactive jump buttons. It supports headings (`##`, `###`), bulleted and numbered lists, `**bold**`, `*italic*`, inline `` `code` ``, and syntax-styled code blocks.

Clicking any timestamp from Grid View, Summary Tabs, or Notes automatically transitions to Theater View if needed and seeks/plays the video at that exact second—using initial `start` embed parameters on first mount and YouTube IFrame JS API `postMessage` (`seekTo` + `playVideo`) for reload-free subsequent seeks.

### 4. Implementation Checklists & Scratchpad
* **Action Checklist (`src/components/ChecklistPanel.tsx`):** Track execution with interactive checkboxes, progress counters, and custom step creation/removal.
* **Personal Notes (`src/components/ScratchpadPanel.tsx`):** Freeform notes editor with a live interactive `RichSummaryRenderer` preview.
* **Code, CLI & Prompt Scratchpad:** Monospace editor for storing terminal commands, Unity CLI flags, or LLM system prompts with one-click copy.

### 5. Built-In Gemini AI Generator, Settings & Chat Import
* **Generator Modal (`src/components/GeneratorModal.tsx`):** Paste any YouTube URL (automatically fetches video title and channel via the Noembed OEmbed API in `src/services/youtubeMeta.ts`), choose a format, optionally supply a custom focus or raw transcript, and generate structured JSON summaries, checklists, tags, and code snippets via `src/services/gemini.ts`.
* **Paste from Chat Workflow:** Copy a pre-formatted prompt or paste an existing Markdown summary directly into the dashboard (strictly validated so empty paste submissions never fall back unexpectedly to the AI endpoint).
* **Gemini Settings Modal (`src/components/SettingsModal.tsx`):** Configure browser-local `localStorage` overrides for the Gemini API key and model name (`gemini-3-flash-preview` by default), with visibility into `.env.local` vs override precedence.

### 6. Search, Filtering & Organization
* **Instant Full-Text Search:** Filters across titles, channels, tags, all summary formats, checklist items, personal notes, and code snippets.
* **Multi-Faceted Filters (`src/components/FilterBar.tsx`):** Filter by Watch Status (`To Watch`, `In Progress`, `Completed`), Favorites, available Summary Formats, and dynamic `#Topic` tag pills.

### 7. Persistence, Export & Theming
* **Local-First Auto-Save (`src/services/storage.ts`):** Automatically saves the video library, Light/Dark theme preference, and optional Gemini overrides to `localStorage`, recovering safely from corrupted storage data.
* **Optional Debounced Firestore Sync (`src/services/firebaseSync.ts`):** Connects to Firebase Auth (Anonymous / Custom Token) and Cloud Firestore when configured, debouncing rapid typing updates (`notes`, `codeSnippet`) while surfacing `Local Saved` vs `Cloud Synced` status in the header.
* **Validated JSON Backup (`src/components/BackupModal.tsx` & `src/utils/validation.ts`):** Export the full library as `.json`, import via `.json` file upload or paste with schema validation and normalization, or reset to the default 3-video seed library.

---

## Pre-Populated Seed Library

On first load (`src/data/seedVideos.ts`), the dashboard initializes with three curated tutorials:
1. **Building an AI-Leveraged Service Business ("The Night Test" & Claude Automation)** — Asynchronous fulfillment pipelines, Claude Projects, and modular prompt chaining.
2. **The AI Skill Roadmap: Choosing Your AI Archetype & Class** — Core LLM primitives, selecting an AI specialization, and proof-of-work habits.
3. **Transitioning from Unity MCP to Unity CLI & Automated Pipeline** — Headless Unity `-batchmode` execution, `-executeMethod` C# entry points, and automated EditMode verification loops.

---

## Modular Codebase Architecture

```text
src/
├── types/
│   └── video.ts                  # Core domain models & UI state unions
├── data/
│   ├── summaryFormats.ts         # Format metadata, watch statuses & badge styling
│   └── seedVideos.ts             # Initial 3-video seed library + deep clone helper
├── utils/
│   ├── youtube.ts                # URL/ID extraction, embed/thumbnail builders, timestamps
│   ├── markdown.ts               # Markdown export & chat prompt builder
│   └── validation.ts             # JSON import schema validation & normalization
├── services/
│   ├── storage.ts                # localStorage persistence (library, theme, settings)
│   ├── firebaseSync.ts           # Optional Firebase Auth & debounced Firestore sync
│   ├── youtubeMeta.ts            # Noembed OEmbed metadata lookup
│   └── gemini.ts                 # Gemini API client, retries & JSON extraction
├── components/
│   ├── Header.tsx
│   ├── FilterBar.tsx
│   ├── GridLibraryView.tsx
│   ├── TheaterWorkspace.tsx
│   ├── SummaryPanel.tsx
│   ├── ChecklistPanel.tsx
│   ├── ScratchpadPanel.tsx
│   ├── RichSummaryRenderer.tsx
│   ├── GeneratorModal.tsx
│   ├── BackupModal.tsx
│   ├── SettingsModal.tsx
│   └── DeleteConfirmModal.tsx
└── App.tsx                       # Top-level state orchestration & modal lifecycle
```

### Video Data Model

```json
{
  "id": "string (YouTube ID or custom ID)",
  "videoId": "string (11-char YouTube ID or custom ID)",
  "url": "string",
  "title": "string",
  "channel": "string",
  "duration": "string",
  "addedAt": "ISO-8601 timestamp",
  "status": "To Watch | In Progress | Completed",
  "favorite": true,
  "tags": ["string"],
  "summaries": {
    "Actionable Advice": "Markdown string with [MM:SS] markers"
  },
  "checklist": [
    { "id": "string", "text": "string", "completed": false }
  ],
  "notes": "string",
  "codeSnippet": "string"
}
```

---

## Cloud Run Migration Checklist (Future Deployment)

The codebase is intentionally local-first today while keeping API and persistence boundaries isolated for future **Google Cloud Run** deployment:

1. **Move Gemini calls server-side:** Replace the direct browser `generativelanguage.googleapis.com` call in `src/services/gemini.ts` with a backend `POST /api/summarize` route (e.g., lightweight Express/Fastify or Hono server serving both the Vite static `dist/` bundle and `/api/*`).
2. **Store secrets in Cloud Secret Manager:** Inject `GEMINI_API_KEY` into the Cloud Run service environment instead of exposing `VITE_GEMINI_API_KEY` in client JS bundles.
3. **Add Firebase Google Sign-In & Firestore Security Rules:** Upgrade `src/services/firebaseSync.ts` from anonymous sessions to authenticated Google Sign-In and publish strict `firestore.rules` scoped to `request.auth.uid == userId`.
4. **Containerize & Deploy:** Add a multi-stage `Dockerfile` (Node build -> static server / API proxy listening on `PORT`) and deploy to Cloud Run.

---

## Future Roadmap

* **Playlist Batch Import:** Paste a YouTube playlist URL (via YouTube Data API v3 or Cloud Run backend proxy) or multi-line URL list to queue and summarize multiple tutorials in one batch.
* **Cross-Device Google Sign-In:** Sync personal libraries across devices behind authenticated Firebase accounts.
* **Transcript Auto-Fetch:** Fetch available captions via a lightweight backend endpoint for higher-precision `[MM:SS]` grounding.

// @ts-nocheck -- Preserved from the initial single-file dashboard prototype; remove as types are incrementally added.
import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Play,
  Search,
  Plus,
  Sparkles,
  CheckSquare,
  Square,
  Star,
  Tag,
  Clock,
  LayoutGrid,
  Columns,
  Sun,
  Moon,
  Copy,
  Check,
  Trash2,
  Download,
  Upload,
  ExternalLink,
  ChevronRight,
  ChevronDown,
  FileText,
  Code,
  ListChecks,
  BookOpen,
  HelpCircle,
  Zap,
  Layers,
  Filter,
  X,
  RefreshCw,
  Terminal,
  Edit3,
  AlertCircle,
  Video,
  ArrowLeft,
  Share2,
  Database
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot
} from 'firebase/firestore';

// ============================================================================
// FIREBASE INITIALIZATION (Safe Initialization with Fallback)
// ============================================================================
let db = null;
let auth = null;
const appId =
  typeof __app_id !== 'undefined'
    ? __app_id
    : import.meta.env.VITE_APP_ID || 'yt-ai-summary-dashboard';

try {
  const rawFirebaseConfig =
    typeof __firebase_config !== 'undefined' && __firebase_config
      ? __firebase_config
      : import.meta.env.VITE_FIREBASE_CONFIG;
  if (rawFirebaseConfig) {
    const firebaseConfig = JSON.parse(rawFirebaseConfig);
    const app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
  }
} catch (err) {
  console.warn('Firebase configuration not available, running in in-memory/JSON mode:', err);
}

// ============================================================================
// SUMMARY FORMAT DEFINITIONS
// ============================================================================
const SUMMARY_FORMATS = [
  {
    id: 'Actionable Advice',
    label: 'Actionable Advice',
    shortLabel: 'Actionable',
    icon: Zap,
    color: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
    description: 'Concrete takeaways, frameworks, and next steps you can execute immediately.'
  },
  {
    id: 'Quick TL;DR',
    label: 'Quick TL;DR',
    shortLabel: 'TL;DR',
    icon: Sparkles,
    color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30',
    description: 'High-level executive overview of the video in 60 seconds.'
  },
  {
    id: 'Key Takeaways',
    label: 'Key Takeaways',
    shortLabel: 'Takeaways',
    icon: BookOpen,
    color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
    description: 'Bulleted core concepts, mental models, and paradigm shifts.'
  },
  {
    id: 'Timestamped Breakdown',
    label: 'Timestamped Breakdown',
    shortLabel: 'Timestamps',
    icon: Clock,
    color: 'text-sky-400 bg-sky-500/10 border-sky-500/30',
    description: 'Chronological chapter-by-chapter breakdown with clickable [MM:SS] markers.'
  },
  {
    id: 'Step-by-Step Guide',
    label: 'Step-by-Step Guide',
    shortLabel: 'Step-by-Step',
    icon: Layers,
    color: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
    description: 'Sequential implementation workflow for technical tutorials and builds.'
  },
  {
    id: 'Targeted Q&A',
    label: 'Targeted Q&A',
    shortLabel: 'Custom Q&A',
    icon: HelpCircle,
    color: 'text-rose-400 bg-rose-500/10 border-rose-500/30',
    description: 'Answers a specific question or extracts a custom angle you specify.'
  }
];

// ============================================================================
// SEED DATA: THE 3 PRE-POPULATED TUTORIAL VIDEOS FROM RECENT CHATS
// ============================================================================
const INITIAL_VIDEOS = [
  {
    id: 'XxWqn2QB-oM',
    videoId: 'XxWqn2QB-oM',
    url: 'https://youtu.be/XxWqn2QB-oM',
    title: 'Building an AI-Leveraged Service Business ("The Night Test" & Claude Automation)',
    channel: 'AI Systems & Productized Strategy',
    duration: '19:42',
    addedAt: '2026-10-19T14:30:00Z',
    status: 'In Progress',
    favorite: true,
    tags: ['AI Workflows', 'Business', 'Claude', 'Automation'],
    summaries: {
      'Actionable Advice': `### Core Framework: "The Night Test" [01:15]
Before selling or scaling any service offering, run it through **The Night Test**: *Could you fulfill 80–90% of the core client deliverable at 2:00 AM without getting on a live Zoom call or waiting on synchronous back-and-forth?*
* **Eliminate Synchronous Bottlenecks [03:10]:** Replace open-ended "discovery calls" and live kickoff meetings with structured asynchronous onboarding forms and Loom walk-throughs.
* **Productize the Output, Not Your Hours [04:30]:** Define a crisp, repeatable deliverable (e.g., an automated audit, a 30-day content engine, or a conversion asset pack) with fixed scope and clear inputs.

### Building the Claude Fulfillment Pipeline [08:45]
Instead of using AI for generic one-off prompts, turn your fulfillment into a **multi-stage assembly line**:
1. **Context Ingestion Layer [09:50]:** Feed the client's raw onboarding questionnaire, brand voice samples, and competitor URLs into a dedicated Claude Project with permanent knowledge files.
2. **Modular Prompt Chaining [12:20]:** Break fulfillment into 3 distinct prompts rather than one mega-prompt: (1) Research & Strategy Synthesis, (2) Core Asset Generation, and (3) QA / Brand Tone Polish.
3. **Human-in-the-Loop Last Mile [16:10]:** Spend your manual time strictly on the final 15%—reviewing edge cases, recording a 3-minute personalized Loom delivery video, and refining high-leverage strategy.`,
      'Quick TL;DR': `### Executive Summary [00:00]
This tutorial breaks down how solo operators and lean agencies can transition from time-for-money consulting into an **AI-leveraged productized service**.

By applying **"The Night Test"** [01:15] to strip out synchronous meetings and pairing standardized client intake with **Claude Projects prompt pipelines** [08:45], you can compress a 10-hour fulfillment cycle down to 45 minutes of high-leverage human review [16:10] while maintaining premium quality.`,
      'Timestamped Breakdown': `### Chronological Chapters
* **[00:00] The Agency Trap:** Why traditional retainers break when you try to scale solo.
* **[01:15] The "Night Test" Explained:** Evaluating whether your service can be delivered asynchronously at 2:00 AM.
* **[04:30] Scoping a Productized Offer:** Turning vague consulting into a concrete, repeatable deliverable.
* **[06:55] Async Client Onboarding:** Designing intake forms that capture 100% of required context up front.
* **[08:45] Architecture of a Claude Fulfillment Engine:** Setting up System Prompts and Few-Shot Examples.
* **[12:20] Prompt Chaining vs. Mega-Prompts:** Why 3 sequential steps beat 1 giant prompt every time.
* **[16:10] The 85/15 Rule:** Where AI stops and human taste/QA takes over.`
    },
    checklist: [
      { id: 'c1-1', text: "Audit current service offerings against 'The Night Test' (can it be done at 2 AM with zero live calls?)", completed: true },
      { id: 'c1-2', text: 'Standardize async client intake form to capture brand voice, examples, and goals up front', completed: true },
      { id: 'c1-3', text: 'Create a dedicated Claude Project with golden-standard few-shot deliverable examples', completed: false },
      { id: 'c1-4', text: 'Split fulfillment workflow into a 3-step prompt chain (Research -> Draft -> Polish)', completed: false },
      { id: 'c1-5', text: 'Record a reusable 3-minute Loom delivery template for client handoffs', completed: false }
    ],
    notes: `Key insight from [08:45]: Never ask the LLM to strategize AND write final copy in the same turn. Separate the diagnostic step from the creative execution step.`,
    codeSnippet: `# Claude System Prompt Template (Fulfillment Stage 2)
<role>
You are a Senior Direct-Response Strategist fulfilling a productized audit.
</role>
<client_context>
{{PASTE_ASYNC_INTAKE_JSON}}
</client_context>
<instructions>
1. Analyze the intake against the 5-point conversion rubric.
2. Output strictly using the Golden Deliverable Markdown schema.
3. Flag any missing assumptions under [HUMAN_REVIEW_REQUIRED].
</instructions>`
  },
  {
    id: 'mn0agTT8lG8',
    videoId: 'mn0agTT8lG8',
    url: 'https://youtu.be/mn0agTT8lG8',
    title: 'The AI Skill Roadmap: Choosing Your AI Archetype & Class',
    channel: 'Future-Proof Engineering',
    duration: '17:25',
    addedAt: '2026-10-20T09:15:00Z',
    status: 'Completed',
    favorite: true,
    tags: ['AI Workflows', 'Career', 'Learning Roadmap'],
    summaries: {
      'Actionable Advice': `### Stop Tool-Hopping—Pick Your "AI Class" [00:45]
The biggest trap in AI right now is trying to learn every new model release, wrapper, and framework every week. Treat the AI ecosystem like an RPG and commit to **one primary Class/Archetype** for 90 days:
* **Class 1: The AI Workflow Operator [03:20]:** Masters orchestration, prompt engineering, CLI automation, and connecting APIs/agents to solve business bottlenecks without writing heavy custom infrastructure.
* **Class 2: The Full-Stack AI Builder [07:15]:** Focuses on shipping end-to-end applications—combining frontend UI, structured LLM outputs, RAG pipelines, and tool-calling.
* **Class 3: The Domain Specialist + AI Multiplier [11:40]:** Takes deep existing expertise (e.g., Game Dev, Finance, Legal, Design) and builds custom scripts/pipelines that make them 5x faster than peers.

### How to Build Proof of Work [15:05]
* **Implement the "One Input, One Shipped Artifact" Rule [15:05]:** For every tutorial you watch, immediately build a working script, template, or mini-app and document it publicly.`,
      'Key Takeaways': `### Core Mental Models
* **Primitives Over Wrappers [02:10]:** Tools change every 60 days; core primitives (context management, structured JSON schemas, CLI scripting, evaluation loops) compound for years.
* **Depth Beats Surface Area [07:15]:** Knowing how to reliably chain one model via API/CLI with deterministic validation is worth 10x more than casually testing 20 browser tools.
* **Stack Your Unfair Advantage [11:40]:** Don't abandon your existing technical background—use AI to automate the tedious 60% of your existing domain.`
    },
    checklist: [
      { id: 'c2-1', text: 'Select primary AI Archetype/Class and pause unrelated tool-hopping for 30 days', completed: true },
      { id: 'c2-2', text: 'Master core LLM primitives: structured JSON schemas, system prompts, and CLI scripting', completed: true },
      { id: 'c2-3', text: 'Build 1 end-to-end automated workflow repository as tangible proof-of-work', completed: true },
      { id: 'c2-4', text: 'Create a personal knowledge dashboard to track and apply tutorial takeaways', completed: true }
    ],
    notes: `Selected focus: Combining Domain Specialist (Unity/Game Dev + Web Apps) with AI Workflow Operator automation. Focus on CLI pipelines and structured tooling.`,
    codeSnippet: `// Core Primitive: Enforcing Deterministic JSON Output
const schema = {
  type: "OBJECT",
  properties: {
    archetype: { type: "STRING" },
    weeklyActionPlan: { type: "ARRAY", items: { type: "STRING" } },
    bottleneckRemoved: { type: "STRING" }
  },
  required: ["archetype", "weeklyActionPlan"]
};`
  },
  {
    id: 'ppFshgFOgXU',
    videoId: 'ppFshgFOgXU',
    url: 'https://youtu.be/ppFshgFOgXU',
    title: 'Transitioning from Unity MCP to Unity CLI & Automated Pipeline',
    channel: 'GameDev Automation Lab',
    duration: '16:18',
    addedAt: '2026-10-20T18:45:00Z',
    status: 'In Progress',
    favorite: false,
    tags: ['Game Dev', 'Unity', 'CLI', 'Automation'],
    summaries: {
      'Actionable Advice': `### Why Move Beyond Heavy Unity MCP Wrappers? [01:05]
While Model Context Protocol (MCP) servers for Unity are great for rapid prototyping, they often introduce **high token overhead, editor socket disconnects, and non-deterministic scene state bugs** during complex tasks.
* **Shift to Direct Unity CLI (\`-batchmode\`) [03:50]:** Coding agents (like Claude Code / CLI tools) are already world-class at invoking command-line binaries, reading stdout logs, and parsing exit codes without needing a heavyweight middleware layer.
* **Expose Static C# Entry Points with \`-executeMethod\` [06:30]:** Create a lightweight \`AutomationPipeline.cs\` editor script with static methods for scene validation, prefab generation, and build verification.
* **Automated Test Runner Loop [09:55]:** Configure your agent to run EditMode and PlayMode tests via CLI, parse the XML/JSON test results, and self-heal compilation or logic errors automatically [14:15].`,
      'Step-by-Step Guide': `### Step-by-Step Unity CLI Pipeline Setup
1. **Step 1: Create the CLI Wrapper Script [03:50]**
   Alias your Unity Editor binary path so your terminal and AI agent can call it cleanly from the project root.
2. **Step 2: Build \`Editor/CLIEntryPoints.cs\` [06:30]**
   Write static methods decorated for CLI execution that accept custom command-line arguments via \`System.Environment.GetCommandLineArgs()\`.
3. **Step 3: Pipe Logs to Stdout (\`-logFile -\`) [09:55]**
   Always pass \`-logFile -\` so compiler warnings and stack traces stream directly back into your terminal/agent context instead of hiding in a background file.
4. **Step 4: Wire Up EditMode Verification [14:15]**
   Run automated tests before committing any generated C# script or prefab modification.`
    },
    checklist: [
      { id: 'c3-1', text: 'Create Editor/AutomationCLI.cs with static entry points for -executeMethod', completed: true },
      { id: 'c3-2', text: 'Configure headless Unity CLI execution flags (-batchmode -nographics -quit -logFile -)', completed: true },
      { id: 'c3-3', text: 'Replace flaky MCP socket queries with deterministic CLI scene validation scripts', completed: false },
      { id: 'c3-4', text: 'Add automated EditMode test runner check to the agent verification loop', completed: false }
    ],
    notes: `Remember at [09:55]: If Unity is already open in GUI mode, running a second instance on the same project folder will fail with a lockfile error unless you use a dedicated build/test clone or trigger via a lightweight local HTTP/watcher hook.`,
    codeSnippet: `# Run Unity Headless CLI Method & Stream Logs to Terminal
/Applications/Unity/Hub/Editor/6000.0.23f1/Unity.app/Contents/MacOS/Unity \\
  -batchmode \\
  -nographics \\
  -quit \\
  -projectPath "$(pwd)" \\
  -executeMethod AutomationCLI.ValidateAndBuildScene \\
  -logFile -`
  }
];

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

// Extract 11-char YouTube ID from any standard YouTube URL or raw ID
function extractYouTubeId(input) {
  if (!input) return null;
  const trimmed = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const regex = /(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?|shorts)\/|.*[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
  const match = trimmed.match(regex);
  return match ? match[1] : null;
}

// Convert "MM:SS" or "HH:MM:SS" string to total seconds
function parseTimestampToSeconds(tsString) {
  const clean = tsString.replace(/[\[\]()]/g, '').trim();
  const parts = clean.split(':').map(Number);
  if (parts.some(isNaN)) return 0;
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  return 0;
}

// Convert seconds back to MM:SS
function formatSecondsToTimestamp(totalSeconds) {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = Math.floor(totalSeconds % 60);
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

// Exponential backoff wrapper for Gemini API calls
async function fetchWithRetry(url, options, retries = 3) {
  let delay = 1000;
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, options);
      if (res.ok) return await res.json();
      if (res.status !== 429 && res.status < 500) {
        const errText = await res.text();
        throw new Error(`API Error (${res.status}): ${errText}`);
      }
    } catch (err) {
      if (i === retries - 1) throw err;
    }
    await new Promise((r) => setTimeout(r, delay));
    delay *= 2;
  }
}

// ============================================================================
// CUSTOM MARKDOWN + CLICKABLE TIMESTAMP RENDERER COMPONENT
// ============================================================================
function RichSummaryRenderer({ content, onTimestampClick, isDark }) {
  if (!content) return null;

  // Render inline text with bold (**text**), inline code (`code`), and clickable timestamps ([MM:SS] or MM:SS)
  const renderInlineTokens = (text, lineIdx) => {
    // Matches [01:23], (01:23), [1:02:15], or standalone 01:23, plus **bold** and `code`
    const tokenRegex = /(\[?\(?\b(?:\d{1,2}:)?\d{1,2}:\d{2}\b\)?\]?|\*\*[^*]+\*\*|`[^`]+`)/g;
    const parts = text.split(tokenRegex);

    return parts.map((part, idx) => {
      if (!part) return null;

      // Check if it's a timestamp
      if (/^\[?\(?(?:\d{1,2}:)?\d{1,2}:\d{2}\)?\]?$/.test(part)) {
        const cleanTs = part.replace(/[\[\]()]/g, '');
        const seconds = parseTimestampToSeconds(cleanTs);
        return (
          <button
            key={`${lineIdx}-ts-${idx}`}
            onClick={() => onTimestampClick(seconds, cleanTs)}
            title={`Jump video to ${cleanTs}`}
            className="inline-flex items-center gap-1 px-2 py-0.5 mx-0.5 text-xs font-mono font-semibold rounded-md bg-indigo-500/15 text-indigo-400 hover:bg-indigo-500 hover:text-white border border-indigo-500/30 transition-all duration-150 cursor-pointer shadow-sm group"
          >
            <Play className="w-2.5 h-2.5 fill-current group-hover:scale-110 transition-transform" />
            <span>{cleanTs}</span>
          </button>
        );
      }

      // Check if it's bold
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong
            key={`${lineIdx}-b-${idx}`}
            className={isDark ? 'font-semibold text-slate-100' : 'font-semibold text-slate-900'}
          >
            {renderInlineTokens(part.slice(2, -2), `${lineIdx}-${idx}`)}
          </strong>
        );
      }

      // Check if it's inline code
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code
            key={`${lineIdx}-c-${idx}`}
            className={`px-1.5 py-0.5 mx-0.5 text-xs font-mono rounded ${
              isDark
                ? 'bg-slate-800 text-amber-300 border border-slate-700'
                : 'bg-slate-200/80 text-indigo-700 border border-slate-300'
            }`}
          >
            {part.slice(1, -1)}
          </code>
        );
      }

      return <span key={`${lineIdx}-t-${idx}`}>{part}</span>;
    });
  };

  const lines = content.split('\n');

  return (
    <div className="space-y-2.5 leading-relaxed text-sm">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) return <div key={idx} className="h-1" />;

        if (line.startsWith('### ')) {
          return (
            <h3
              key={idx}
              className={`text-base font-bold pt-2 pb-1 flex items-center gap-2 border-b ${
                isDark
                  ? 'text-slate-100 border-slate-800'
                  : 'text-slate-800 border-slate-200'
              }`}
            >
              {renderInlineTokens(line.replace('### ', ''), idx)}
            </h3>
          );
        }

        if (line.startsWith('## ')) {
          return (
            <h2
              key={idx}
              className={`text-lg font-bold pt-3 pb-1 ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              {renderInlineTokens(line.replace('## ', ''), idx)}
            </h2>
          );
        }

        if (line.startsWith('* ') || line.startsWith('- ')) {
          return (
            <div key={idx} className="flex items-start gap-2.5 pl-1">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2 shrink-0" />
              <div className={isDark ? 'text-slate-300' : 'text-slate-700'}>
                {renderInlineTokens(line.slice(2), idx)}
              </div>
            </div>
          );
        }

        if (/^\d+\.\s/.test(line)) {
          const numMatch = line.match(/^(\d+)\.\s(.*)/);
          if (numMatch) {
            return (
              <div key={idx} className="flex items-start gap-2.5 pl-1">
                <span className="text-xs font-mono font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 rounded px-1.5 py-0.5 mt-0.5 shrink-0">
                  {numMatch[1]}
                </span>
                <div className={isDark ? 'text-slate-300' : 'text-slate-700'}>
                  {renderInlineTokens(numMatch[2], idx)}
                </div>
              </div>
            );
          }
        }

        return (
          <p key={idx} className={isDark ? 'text-slate-300' : 'text-slate-700'}>
            {renderInlineTokens(line, idx)}
          </p>
        );
      })}
    </div>
  );
}

// ============================================================================
// MAIN DASHBOARD APPLICATION
// ============================================================================
export default function App() {
  // Theme & View Mode State
  const [isDark, setIsDark] = useState(true);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'theater'

  // Video Library State (Initialized immediately with the 3 seed videos)
  const [videos, setVideos] = useState(INITIAL_VIDEOS);
  const [selectedVideoId, setSelectedVideoId] = useState(INITIAL_VIDEOS[0].id);

  // Active Workspace Tabs in Theater View
  const [rightPaneSection, setRightPaneSection] = useState('summaries'); // 'summaries' | 'checklist' | 'scratchpad'
  const [activeSummaryFormat, setActiveSummaryFormat] = useState('Actionable Advice');

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All'); // 'All' | 'To Watch' | 'In Progress' | 'Completed'
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [selectedTag, setSelectedTag] = useState('All');
  const [selectedFormatFilter, setSelectedFormatFilter] = useState('All');

  // Player & Timestamp Seeking State
  const iframeRef = useRef(null);
  const [currentSeekSeconds, setCurrentSeekSeconds] = useState(0);
  const [lastClickedTimestamp, setLastClickedTimestamp] = useState(null);

  // Interactive Controls State
  const [newChecklistItemText, setNewChecklistItemText] = useState('');
  const [newTagInput, setNewTagInput] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  // Modals State
  const [isGeneratorModalOpen, setIsGeneratorModalOpen] = useState(false);
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);
  const [deleteConfirmVideoId, setDeleteConfirmVideoId] = useState(null);

  // AI Summary Generator Modal State
  const [genUrl, setGenUrl] = useState('');
  const [genTitle, setGenTitle] = useState('');
  const [genChannel, setGenChannel] = useState('');
  const [genFormat, setGenFormat] = useState('Actionable Advice');
  const [genCustomFocus, setGenCustomFocus] = useState('');
  const [genTranscript, setGenTranscript] = useState('');
  const [genExternalSummary, setGenExternalSummary] = useState('');
  const [genTags, setGenTags] = useState('AI Workflows, Tutorial');
  const [genMode, setGenMode] = useState('ai'); // 'ai' | 'paste'
  const [isFetchingMeta, setIsFetchingMeta] = useState(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [showAdvancedContext, setShowAdvancedContext] = useState(false);

  // Backup JSON State
  const [importJsonText, setImportJsonText] = useState('');

  // Firebase Auth & Sync State
  const [user, setUser] = useState(null);
  const [cloudSynced, setCloudSynced] = useState(false);

  // Show temporary notification banner
  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  // --------------------------------------------------------------------------
  // 1. FIREBASE AUTH & FIRESTORE PERSISTENCE
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (!auth) return;
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.warn('Auth fallback to local session:', err);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user || !db) return;
    const colRef = collection(db, 'artifacts', appId, 'users', user.uid, 'videos');
    const unsubscribe = onSnapshot(
      colRef,
      (snapshot) => {
        if (snapshot.empty) {
          // Seed initial 3 videos into user's cloud collection on first visit
          INITIAL_VIDEOS.forEach((v) => {
            const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'videos', v.id);
            setDoc(docRef, v).catch(() => {});
          });
          setCloudSynced(true);
        } else {
          const loaded = [];
          snapshot.forEach((d) => loaded.push(d.data()));
          loaded.sort((a, b) => new Date(b.addedAt || 0) - new Date(a.addedAt || 0));
          setVideos(loaded);
          setCloudSynced(true);
        }
      },
      (err) => {
        console.warn('Firestore snapshot fallback:', err);
      }
    );
    return () => unsubscribe();
  }, [user]);

  // Helper to update a video both in React state and Firestore
  const saveVideoUpdate = async (updatedVideo) => {
    setVideos((prev) =>
      prev.map((v) => (v.id === updatedVideo.id ? updatedVideo : v))
    );
    if (user && db) {
      try {
        const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'videos', updatedVideo.id);
        await setDoc(docRef, updatedVideo);
      } catch (err) {
        console.warn('Could not sync update to cloud:', err);
      }
    }
  };

  // Helper to add or merge a video
  const saveNewOrMergedVideo = async (videoObj) => {
    setVideos((prev) => {
      const exists = prev.some((v) => v.id === videoObj.id);
      if (exists) {
        return prev.map((v) => (v.id === videoObj.id ? videoObj : v));
      }
      return [videoObj, ...prev];
    });
    if (user && db) {
      try {
        const docRef = doc(db, 'artifacts', appId, 'users', user.uid, 'videos', videoObj.id);
        await setDoc(docRef, videoObj);
      } catch (err) {
        console.warn('Could not save new video to cloud:', err);
      }
    }
  };

  // Helper to delete a video
  const handleDeleteVideo = async (idToDelete) => {
    const remaining = videos.filter((v) => v.id !== idToDelete);
    setVideos(remaining);
    setDeleteConfirmVideoId(null);
    if (selectedVideoId === idToDelete && remaining.length > 0) {
      setSelectedVideoId(remaining[0].id);
    }
    if (user && db) {
      try {
        await deleteDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'videos', idToDelete));
      } catch (err) {
        console.warn('Could not delete from cloud:', err);
      }
    }
    showToast('Video removed from library');
  };

  // --------------------------------------------------------------------------
  // 2. CURRENTLY SELECTED VIDEO & DERIVED TAGS
  // --------------------------------------------------------------------------
  const selectedVideo = useMemo(() => {
    return videos.find((v) => v.id === selectedVideoId) || videos[0] || null;
  }, [videos, selectedVideoId]);

  // Keep activeSummaryFormat valid when switching videos
  useEffect(() => {
    if (!selectedVideo) return;
    const availableFormats = Object.keys(selectedVideo.summaries || {});
    if (availableFormats.length > 0 && !availableFormats.includes(activeSummaryFormat)) {
      setActiveSummaryFormat(availableFormats[0]);
    }
  }, [selectedVideoId, selectedVideo]);

  const allTags = useMemo(() => {
    const tagSet = new Set();
    videos.forEach((v) => (v.tags || []).forEach((t) => tagSet.add(t)));
    return ['All', ...Array.from(tagSet)];
  }, [videos]);

  // --------------------------------------------------------------------------
  // 3. SEARCH & FILTER ENGINE
  // --------------------------------------------------------------------------
  const filteredVideos = useMemo(() => {
    return videos.filter((video) => {
      // Status filter
      if (statusFilter !== 'All' && video.status !== statusFilter) return false;
      // Favorites filter
      if (favoritesOnly && !video.favorite) return false;
      // Tag filter
      if (selectedTag !== 'All' && !(video.tags || []).includes(selectedTag)) return false;
      // Summary Format filter
      if (
        selectedFormatFilter !== 'All' &&
        !Object.keys(video.summaries || {}).includes(selectedFormatFilter)
      ) {
        return false;
      }
      // Instant Full-Text Search
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        const inTitle = (video.title || '').toLowerCase().includes(q);
        const inChannel = (video.channel || '').toLowerCase().includes(q);
        const inTags = (video.tags || []).some((t) => t.toLowerCase().includes(q));
        const inSummaries = Object.values(video.summaries || {}).some((s) =>
          s.toLowerCase().includes(q)
        );
        const inChecklist = (video.checklist || []).some((c) =>
          c.text.toLowerCase().includes(q)
        );
        const inNotes =
          (video.notes || '').toLowerCase().includes(q) ||
          (video.codeSnippet || '').toLowerCase().includes(q);

        return inTitle || inChannel || inTags || inSummaries || inChecklist || inNotes;
      }
      return true;
    });
  }, [videos, statusFilter, favoritesOnly, selectedTag, selectedFormatFilter, searchQuery]);

  // --------------------------------------------------------------------------
  // 4. INLINE YOUTUBE PLAYER TIMESTAMP SEEKING
  // --------------------------------------------------------------------------
  const seekToTimestamp = (seconds, label) => {
    setCurrentSeekSeconds(seconds);
    setLastClickedTimestamp(label || formatSecondsToTimestamp(seconds));

    // If user is in Grid View, automatically switch to Split-Screen Theater View
    if (viewMode !== 'theater') {
      setViewMode('theater');
    }

    // Use YouTube IFrame JS API postMessage for instant, reload-free seeking + playback
    if (iframeRef.current && iframeRef.current.contentWindow) {
      try {
        iframeRef.current.contentWindow.postMessage(
          JSON.stringify({
            event: 'command',
            func: 'seekTo',
            args: [seconds, true]
          }),
          '*'
        );
        iframeRef.current.contentWindow.postMessage(
          JSON.stringify({
            event: 'command',
            func: 'playVideo',
            args: []
          }),
          '*'
        );
      } catch (e) {
        console.warn('PostMessage seek fallback:', e);
      }
    }

    showToast(`Jumped player to [${label || formatSecondsToTimestamp(seconds)}]`);
  };

  // --------------------------------------------------------------------------
  // 5. VIDEO INTERACTION HANDLERS (Favorites, Status, Checklist, Notes, Tags)
  // --------------------------------------------------------------------------
  const toggleFavorite = (video, e) => {
    if (e) e.stopPropagation();
    saveVideoUpdate({ ...video, favorite: !video.favorite });
  };

  const updateVideoStatus = (video, newStatus) => {
    saveVideoUpdate({ ...video, status: newStatus });
    showToast(`Status updated to "${newStatus}"`);
  };

  const toggleChecklistItem = (itemId) => {
    if (!selectedVideo) return;
    const updatedChecklist = (selectedVideo.checklist || []).map((item) =>
      item.id === itemId ? { ...item, completed: !item.completed } : item
    );
    saveVideoUpdate({ ...selectedVideo, checklist: updatedChecklist });
  };

  const addChecklistItem = (e) => {
    e.preventDefault();
    if (!newChecklistItemText.trim() || !selectedVideo) return;
    const newItem = {
      id: `chk-${Date.now()}`,
      text: newChecklistItemText.trim(),
      completed: false
    };
    saveVideoUpdate({
      ...selectedVideo,
      checklist: [...(selectedVideo.checklist || []), newItem]
    });
    setNewChecklistItemText('');
  };

  const deleteChecklistItem = (itemId) => {
    if (!selectedVideo) return;
    saveVideoUpdate({
      ...selectedVideo,
      checklist: (selectedVideo.checklist || []).filter((i) => i.id !== itemId)
    });
  };

  const handleAddTag = (e) => {
    e.preventDefault();
    if (!newTagInput.trim() || !selectedVideo) return;
    const cleanTag = newTagInput.trim();
    if (!(selectedVideo.tags || []).includes(cleanTag)) {
      saveVideoUpdate({
        ...selectedVideo,
        tags: [...(selectedVideo.tags || []), cleanTag]
      });
    }
    setNewTagInput('');
  };

  const handleRemoveTag = (tagToRemove) => {
    if (!selectedVideo) return;
    saveVideoUpdate({
      ...selectedVideo,
      tags: (selectedVideo.tags || []).filter((t) => t !== tagToRemove)
    });
  };

  const handleCopyMarkdown = (video) => {
    if (!video) return;
    const summariesMd = Object.entries(video.summaries || {})
      .map(([fmt, text]) => `## ${fmt}\n\n${text}`)
      .join('\n\n---\n\n');
    const checklistMd = (video.checklist || [])
      .map((c) => `- [${c.completed ? 'x' : ' '}] ${c.text}`)
      .join('\n');

    const fullMarkdown = `# ${video.title}\n- **URL:** ${video.url}\n- **Status:** ${video.status}\n- **Tags:** ${(video.tags || []).join(', ')}\n\n${summariesMd}\n\n## Action Checklist\n${checklistMd}\n\n## Personal Notes\n${video.notes || 'None'}\n\n\`\`\`\n${video.codeSnippet || ''}\n\`\`\``;

    navigator.clipboard.writeText(fullMarkdown);
    setCopiedId(video.id);
    showToast('Full summary & notes copied as Markdown!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  // --------------------------------------------------------------------------
  // 6. AUTO-FETCH YOUTUBE METADATA & AI SUMMARY GENERATOR (GEMINI API)
  // --------------------------------------------------------------------------
  const openGeneratorForExistingVideo = (video, preferredFormat = 'Step-by-Step Guide') => {
    setGenUrl(video.url);
    setGenTitle(video.title);
    setGenChannel(video.channel || '');
    setGenFormat(preferredFormat);
    setGenTags((video.tags || []).join(', '));
    setGenCustomFocus('');
    setGenTranscript('');
    setGenExternalSummary('');
    setIsGeneratorModalOpen(true);
  };

  const openGeneratorFresh = () => {
    setGenUrl('');
    setGenTitle('');
    setGenChannel('');
    setGenFormat('Actionable Advice');
    setGenTags('AI Workflows, Tutorial');
    setGenCustomFocus('');
    setGenTranscript('');
    setGenExternalSummary('');
    setIsGeneratorModalOpen(true);
  };

  // Auto-fetch video title & author via public Noembed OEmbed API when URL changes
  const handleUrlInputChange = async (val) => {
    setGenUrl(val);
    const extractedId = extractYouTubeId(val);
    if (extractedId) {
      // Check if we already have this video in our library
      const existing = videos.find((v) => v.videoId === extractedId);
      if (existing) {
        setGenTitle(existing.title);
        setGenChannel(existing.channel || '');
        setGenTags((existing.tags || []).join(', '));
        return;
      }

      setIsFetchingMeta(true);
      try {
        const res = await fetch(
          `https://noembed.com/embed?url=https://www.youtube.com/watch?v=${extractedId}`
        );
        const data = await res.json();
        if (data && data.title) {
          setGenTitle(data.title);
        }
        if (data && data.author_name) {
          setGenChannel(data.author_name);
        }
      } catch (err) {
        console.warn('Metadata fetch skipped:', err);
      } finally {
        setIsFetchingMeta(false);
      }
    }
  };

  const handleCopyPromptForChat = () => {
    const promptText = `Please summarize this YouTube video (${genUrl || '[Insert URL]'})${
      genTitle ? ` titled "${genTitle}"` : ''
    } using the "${genFormat}" format.\n${
      genCustomFocus ? `Focus specifically on: ${genCustomFocus}\n` : ''
    }Include clickable [MM:SS] timestamps for key sections and 4-5 concrete action items.`;
    navigator.clipboard.writeText(promptText);
    showToast('Prompt copied! Paste it into chat anytime.');
  };

  const handleGenerateOrSaveSummary = async (e) => {
    e.preventDefault();
    const extractedId = extractYouTubeId(genUrl) || `custom-${Date.now().toString().slice(-6)}`;
    const cleanTitle = genTitle.trim() || `YouTube Video (${extractedId})`;
    const cleanChannel = genChannel.trim() || 'YouTube Creator';
    const parsedTags = genTags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const existingVideo = videos.find((v) => v.videoId === extractedId || v.id === extractedId);

    // Mode 1: User pasted an external summary directly
    if (genMode === 'paste' && genExternalSummary.trim()) {
      const updatedVideo = existingVideo
        ? {
            ...existingVideo,
            title: cleanTitle,
            channel: cleanChannel,
            tags: Array.from(new Set([...(existingVideo.tags || []), ...parsedTags])),
            summaries: {
              ...(existingVideo.summaries || {}),
              [genFormat]: genExternalSummary.trim()
            }
          }
        : {
            id: extractedId,
            videoId: extractedId,
            url: genUrl || `https://youtu.be/${extractedId}`,
            title: cleanTitle,
            channel: cleanChannel,
            duration: 'Video',
            addedAt: new Date().toISOString(),
            status: 'To Watch',
            favorite: false,
            tags: parsedTags.length ? parsedTags : ['Tutorial'],
            summaries: {
              [genFormat]: genExternalSummary.trim()
            },
            checklist: [
              {
                id: `chk-${Date.now()}-1`,
                text: `Review ${genFormat} notes and implement key takeaways`,
                completed: false
              }
            ],
            notes: '',
            codeSnippet: ''
          };

      await saveNewOrMergedVideo(updatedVideo);
      setSelectedVideoId(updatedVideo.id);
      setActiveSummaryFormat(genFormat);
      setViewMode('theater');
      setIsGeneratorModalOpen(false);
      showToast(`Saved "${genFormat}" summary to library!`);
      return;
    }

    // Mode 2: Generate directly via Gemini API with Google Search Grounding
    setIsGeneratingAI(true);
    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY || '';
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

      const formatObj = SUMMARY_FORMATS.find((f) => f.id === genFormat) || SUMMARY_FORMATS[0];

      const systemPrompt = `You are an expert technical knowledge curator and YouTube video analyst.
Generate a comprehensive, high-signal "${genFormat}" summary (${formatObj.description}).
Formatting Rules:
1. For "summaryMarkdown", use clean Markdown with "### Section Heading [MM:SS]" and bullet points ("* **Concept [MM:SS]:** explanation").
2. ALWAYS include realistic or exact "[MM:SS]" timestamps throughout the summary so the user can click them in the dashboard player.
3. For "actionItems", extract 4 to 5 concrete, specific, actionable checklist items the user can check off as they implement the video's advice.
4. For "codeOrPromptSnippet", provide a helpful CLI command, code template, or system prompt template inspired by the video topic.
Return valid JSON matching the requested schema.`;

      const userQuery = `Analyze and summarize this YouTube video:
- URL: https://www.youtube.com/watch?v=${extractedId}
- Video Title: ${cleanTitle}
- Channel: ${cleanChannel}
- Requested Summary Format: ${genFormat}
${genCustomFocus ? `- Custom User Question / Focus: ${genCustomFocus}` : ''}
${
  genTranscript
    ? `- Provided Transcript / Notes Context:\n${genTranscript}`
    : 'Use your knowledge and Google Search grounding on the video URL/title/topic to provide an accurate, deeply practical breakdown with [MM:SS] timestamps.'
}

Respond ONLY with a valid JSON object containing these keys:
{
  "summaryMarkdown": "string with markdown and [MM:SS] timestamps",
  "actionItems": ["string 1", "string 2", "string 3", "string 4"],
  "codeOrPromptSnippet": "string containing useful prompt, CLI command, or code snippet",
  "suggestedTags": ["tag1", "tag2"]
}`;

      const payload = {
        contents: [{ parts: [{ text: userQuery }] }],
        tools: [{ google_search: {} }],
        systemInstruction: { parts: [{ text: systemPrompt }] },
        generationConfig: {
          responseMimeType: 'application/json'
        }
      };

      const result = await fetchWithRetry(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const rawText = result?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
      const cleanedJson = rawText.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleanedJson);

      const generatedMarkdown =
        parsed.summaryMarkdown ||
        `### ${genFormat} [00:00]\n* **Core Overview [01:15]:** Summary generated for ${cleanTitle}.`;
      const generatedActions = Array.isArray(parsed.actionItems) ? parsed.actionItems : [];
      const generatedSnippet = parsed.codeOrPromptSnippet || '';

      const newChecklistObjects = generatedActions.map((text, idx) => ({
        id: `chk-${Date.now()}-${idx}`,
        text,
        completed: false
      }));

      const updatedVideo = existingVideo
        ? {
            ...existingVideo,
            title: cleanTitle,
            channel: cleanChannel,
            tags: Array.from(
              new Set([
                ...(existingVideo.tags || []),
                ...parsedTags,
                ...(parsed.suggestedTags || [])
              ])
            ).slice(0, 6),
            summaries: {
              ...(existingVideo.summaries || {}),
              [genFormat]: generatedMarkdown
            },
            checklist:
              existingVideo.checklist && existingVideo.checklist.length > 0
                ? existingVideo.checklist
                : newChecklistObjects,
            codeSnippet: existingVideo.codeSnippet || generatedSnippet
          }
        : {
            id: extractedId,
            videoId: extractedId,
            url: `https://youtu.be/${extractedId}`,
            title: cleanTitle,
            channel: cleanChannel,
            duration: 'AI Analyzed',
            addedAt: new Date().toISOString(),
            status: 'In Progress',
            favorite: false,
            tags: Array.from(new Set([...parsedTags, ...(parsed.suggestedTags || [])])).slice(0, 5),
            summaries: {
              [genFormat]: generatedMarkdown
            },
            checklist: newChecklistObjects,
            notes: genCustomFocus ? `Custom Focus: ${genCustomFocus}` : '',
            codeSnippet: generatedSnippet
          };

      await saveNewOrMergedVideo(updatedVideo);
      setSelectedVideoId(updatedVideo.id);
      setActiveSummaryFormat(genFormat);
      setViewMode('theater');
      setIsGeneratorModalOpen(false);
      showToast(`Generated "${genFormat}" summary!`);
    } catch (err) {
      console.error('AI Summary Generation error:', err);
      showToast('AI generation encountered an issue. You can also paste text directly.');
    } finally {
      setIsGeneratingAI(false);
    }
  };

  // --------------------------------------------------------------------------
  // 7. JSON EXPORT / IMPORT BACKUP HANDLERS
  // --------------------------------------------------------------------------
  const handleExportJson = () => {
    const dataStr = JSON.stringify(videos, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `youtube-ai-summaries-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported library JSON backup!');
  };

  const handleImportJson = async () => {
    try {
      const parsed = JSON.parse(importJsonText);
      if (!Array.isArray(parsed)) throw new Error('JSON must be an array of video objects');
      setVideos(parsed);
      if (parsed.length > 0) setSelectedVideoId(parsed[0].id);
      if (user && db) {
        for (const v of parsed) {
          if (v.id) {
            await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'videos', v.id), v);
          }
        }
      }
      setImportJsonText('');
      setIsBackupModalOpen(false);
      showToast(`Imported ${parsed.length} videos into library!`);
    } catch (err) {
      showToast('Invalid JSON format. Please check your backup data.');
    }
  };

  // Calculate overall checklist stats
  const totalActionsStats = useMemo(() => {
    let total = 0;
    let done = 0;
    videos.forEach((v) => {
      (v.checklist || []).forEach((c) => {
        total++;
        if (c.completed) done++;
      });
    });
    return { total, done };
  }, [videos]);

  // Status badge styling helper
  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case 'Completed':
        return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30';
      case 'In Progress':
        return 'bg-amber-500/15 text-amber-400 border-amber-500/30';
      default:
        return 'bg-sky-500/15 text-sky-400 border-sky-500/30';
    }
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-200 ${
        isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
      }`}
    >
      {/* ====================================================================
          FLOATING TOAST NOTIFICATION
      ==================================================================== */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-indigo-600 text-white text-sm font-medium shadow-xl shadow-indigo-600/30 border border-indigo-400/30 animate-bounce">
          <Sparkles className="w-4 h-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ====================================================================
          TOP NAVIGATION HEADER
      ==================================================================== */}
      <header
        className={`sticky top-0 z-30 backdrop-blur-md border-b transition-colors ${
          isDark
            ? 'bg-slate-900/85 border-slate-800/80'
            : 'bg-white/85 border-slate-200'
        }`}
      >
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Brand Logo & Stats */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-indigo-500/25">
              <Video className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold tracking-tight">
                  YouTube AI Knowledge Hub
                </h1>
                <span className="hidden md:inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  {videos.length} Videos • {totalActionsStats.done}/{totalActionsStats.total} Actions Done
                </span>
              </div>
              <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Interactive Timestamped Summaries, Action Checklists & Scratchpad
              </p>
            </div>
          </div>

          {/* Global Search Input */}
          <div className="flex-1 max-w-md mx-2 hidden lg:block">
            <div className="relative">
              <Search
                className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${
                  isDark ? 'text-slate-400' : 'text-slate-500'
                }`}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search titles, [timestamps], takeaways, checklists, or notes..."
                className={`w-full pl-10 pr-8 py-2 text-sm rounded-xl border outline-none transition-all ${
                  isDark
                    ? 'bg-slate-950/80 border-slate-800 text-slate-100 placeholder-slate-500 focus:border-indigo-500'
                    : 'bg-slate-100 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white'
                }`}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2">
            {/* View Switcher: Grid Library vs Split-Screen Theater */}
            <div
              className={`flex items-center p-1 rounded-xl border ${
                isDark
                  ? 'bg-slate-950 border-slate-800'
                  : 'bg-slate-100 border-slate-200'
              }`}
            >
              <button
                onClick={() => setViewMode('grid')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  viewMode === 'grid'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : isDark
                    ? 'text-slate-400 hover:text-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Grid Library</span>
              </button>
              <button
                onClick={() => setViewMode('theater')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  viewMode === 'theater'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : isDark
                    ? 'text-slate-400 hover:text-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Columns className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Theater Split-View</span>
              </button>
            </div>

            {/* Request AI Summary Button */}
            <button
              onClick={openGeneratorFresh}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-md shadow-indigo-600/20 transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Request AI Summary</span>
            </button>

            {/* Backup / JSON Import-Export Button */}
            <button
              onClick={() => setIsBackupModalOpen(true)}
              title="Backup / Export & Import JSON"
              className={`p-2 rounded-xl border transition-colors ${
                isDark
                  ? 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Database className="w-4 h-4" />
            </button>

            {/* Light / Dark Theme Toggle */}
            <button
              onClick={() => setIsDark(!isDark)}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className={`p-2 rounded-xl border transition-colors ${
                isDark
                  ? 'bg-slate-900 border-slate-800 text-amber-400 hover:bg-slate-800'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="px-4 pb-3 lg:hidden">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search titles, [timestamps], summaries, checklists..."
              className={`w-full pl-10 pr-8 py-2 text-sm rounded-xl border outline-none ${
                isDark
                  ? 'bg-slate-950 border-slate-800 text-slate-100'
                  : 'bg-slate-100 border-slate-300 text-slate-900'
              }`}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ====================================================================
          FILTER BAR (Status, Favorites, Format Filter & Topic Tags)
      ==================================================================== */}
      <div
        className={`border-b ${
          isDark ? 'bg-slate-900/40 border-slate-800/70' : 'bg-white/60 border-slate-200/80'
        }`}
      >
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Status & Favorite Filters */}
          <div className="flex flex-wrap items-center gap-1.5">
            {['All', 'To Watch', 'In Progress', 'Completed'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                  statusFilter === st
                    ? 'bg-indigo-600 text-white'
                    : isDark
                    ? 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200'
                }`}
              >
                {st}
              </button>
            ))}

            <button
              onClick={() => setFavoritesOnly(!favoritesOnly)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
                favoritesOnly
                  ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                  : isDark
                  ? 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                  : 'bg-slate-100 text-slate-600 border-slate-200 hover:text-slate-900'
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${favoritesOnly ? 'fill-amber-400' : ''}`} />
              <span>Favorites</span>
            </button>

            {/* Summary Format Dropdown Filter */}
            <select
              value={selectedFormatFilter}
              onChange={(e) => setSelectedFormatFilter(e.target.value)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium border outline-none ${
                isDark
                  ? 'bg-slate-900 border-slate-800 text-slate-300'
                  : 'bg-slate-100 border-slate-200 text-slate-700'
              }`}
            >
              <option value="All">All Summary Formats</option>
              {SUMMARY_FORMATS.map((f) => (
                <option key={f.id} value={f.id}>
                  Has: {f.label}
                </option>
              ))}
            </select>
          </div>

          {/* Tag Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            <Tag className="w-3.5 h-3.5 text-indigo-400 shrink-0 mr-1" />
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                  selectedTag === tag
                    ? 'bg-violet-600 text-white shadow-sm'
                    : isDark
                    ? 'bg-slate-900/90 text-slate-400 hover:text-slate-200 border border-slate-800'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200'
                }`}
              >
                {tag === 'All' ? 'All Topics' : `#${tag}`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ====================================================================
          MAIN CONTENT WORKSPACE (GRID LIBRARY VIEW OR THEATER SPLIT VIEW)
      ==================================================================== */}
      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 py-6">
        {viewMode === 'grid' ? (
          /* ================================================================
             VIEW MODE 1: GRID LIBRARY VIEW
          ================================================================ */
          <div>
            {filteredVideos.length === 0 ? (
              <div
                className={`rounded-2xl border p-12 text-center max-w-lg mx-auto my-8 ${
                  isDark
                    ? 'bg-slate-900/50 border-slate-800'
                    : 'bg-white border-slate-200'
                }`}
              >
                <Search className="w-10 h-10 text-indigo-400 mx-auto mb-3 opacity-80" />
                <h3 className="text-lg font-bold mb-1">No matching video summaries found</h3>
                <p className={`text-xs mb-5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  Try clearing your search filters or request a new AI summary for any YouTube URL.
                </p>
                <div className="flex items-center justify-center gap-3">
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setStatusFilter('All');
                      setFavoritesOnly(false);
                      setSelectedTag('All');
                      setSelectedFormatFilter('All');
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-200 hover:bg-slate-700"
                  >
                    Reset Filters
                  </button>
                  <button
                    onClick={openGeneratorFresh}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    Summarize New Video
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredVideos.map((video) => {
                  const availableFormats = Object.keys(video.summaries || {});
                  const primaryFormat = availableFormats[0] || 'Actionable Advice';
                  const snippetText = (video.summaries?.[primaryFormat] || '')
                    .replace(/###|\*\*|`/g, '')
                    .slice(0, 180);
                  const totalTasks = (video.checklist || []).length;
                  const completedTasks = (video.checklist || []).filter((c) => c.completed).length;
                  const progressPct =
                    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

                  return (
                    <div
                      key={video.id}
                      onClick={() => {
                        setSelectedVideoId(video.id);
                        setViewMode('theater');
                      }}
                      className={`group rounded-2xl border overflow-hidden flex flex-col justify-between transition-all duration-200 cursor-pointer hover:-translate-y-1 ${
                        isDark
                          ? 'bg-slate-900/70 border-slate-800/90 hover:border-indigo-500/60 hover:shadow-xl hover:shadow-indigo-950/30'
                          : 'bg-white border-slate-200 hover:border-indigo-400 hover:shadow-xl hover:shadow-slate-200/70'
                      }`}
                    >
                      <div>
                        {/* Thumbnail Header */}
                        <div className="relative aspect-video bg-slate-950 overflow-hidden">
                          <img
                            src={`https://img.youtube.com/vi/${video.videoId}/hqdefault.jpg`}
                            alt={video.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />

                          {/* Top Badges */}
                          <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                            <span
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border backdrop-blur-md ${getStatusBadgeStyle(
                                video.status
                              )}`}
                            >
                              {video.status}
                            </span>

                            <button
                              onClick={(e) => toggleFavorite(video, e)}
                              className="p-2 rounded-full bg-slate-950/70 text-slate-300 hover:text-amber-400 backdrop-blur-md transition-colors"
                              title="Toggle Favorite"
                            >
                              <Star
                                className={`w-4 h-4 ${
                                  video.favorite ? 'fill-amber-400 text-amber-400' : ''
                                }`}
                              />
                            </button>
                          </div>

                          {/* Center Play Overlay */}
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="w-12 h-12 rounded-full bg-indigo-600/95 text-white flex items-center justify-center shadow-lg shadow-indigo-600/50 transform scale-90 group-hover:scale-100 transition-transform">
                              <Play className="w-5 h-5 fill-current ml-0.5" />
                            </div>
                          </div>

                          {/* Bottom Channel & Duration */}
                          <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-xs text-slate-200">
                            <span className="font-medium truncate max-w-[75%]">
                              {video.channel}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-slate-950/80 font-mono text-[11px]">
                              {video.duration || 'Video'}
                            </span>
                          </div>
                        </div>

                        {/* Card Body */}
                        <div className="p-5">
                          <h2 className="font-bold text-base leading-snug mb-2 line-clamp-2 group-hover:text-indigo-400 transition-colors">
                            {video.title}
                          </h2>

                          {/* Tags */}
                          <div className="flex flex-wrap gap-1.5 mb-3">
                            {(video.tags || []).map((t) => (
                              <span
                                key={t}
                                className={`text-[11px] px-2 py-0.5 rounded-md font-medium ${
                                  isDark
                                    ? 'bg-slate-800 text-slate-300'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                #{t}
                              </span>
                            ))}
                          </div>

                          {/* Summary Preview */}
                          <p
                            className={`text-xs line-clamp-3 mb-4 leading-relaxed ${
                              isDark ? 'text-slate-400' : 'text-slate-600'
                            }`}
                          >
                            {snippetText}...
                          </p>

                          {/* Available Summary Format Pills */}
                          <div className="space-y-1.5 mb-4">
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                              Saved Summary Formats ({availableFormats.length})
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {availableFormats.map((fmt) => {
                                const fmtConfig =
                                  SUMMARY_FORMATS.find((f) => f.id === fmt) || SUMMARY_FORMATS[0];
                                const IconComp = fmtConfig.icon;
                                return (
                                  <span
                                    key={fmt}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedVideoId(video.id);
                                      setActiveSummaryFormat(fmt);
                                      setViewMode('theater');
                                    }}
                                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium border ${fmtConfig.color}`}
                                  >
                                    <IconComp className="w-3 h-3" />
                                    {fmtConfig.shortLabel}
                                  </span>
                                );
                              })}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openGeneratorForExistingVideo(video);
                                }}
                                className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium border border-dashed transition-colors ${
                                  isDark
                                    ? 'border-slate-700 text-slate-400 hover:border-indigo-500 hover:text-indigo-400'
                                    : 'border-slate-300 text-slate-500 hover:border-indigo-500 hover:text-indigo-600'
                                }`}
                              >
                                <Plus className="w-3 h-3" />
                                Add Format
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Card Footer: Action Progress Bar */}
                      <div
                        className={`px-5 py-3 border-t flex items-center justify-between ${
                          isDark
                            ? 'bg-slate-950/40 border-slate-800/80'
                            : 'bg-slate-50 border-slate-200/70'
                        }`}
                      >
                        <div className="flex-1 mr-4">
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span
                              className={`font-medium flex items-center gap-1.5 ${
                                isDark ? 'text-slate-300' : 'text-slate-700'
                              }`}
                            >
                              <ListChecks className="w-3.5 h-3.5 text-indigo-400" />
                              Actions Completed
                            </span>
                            <span className="font-mono text-[11px] text-indigo-400 font-semibold">
                              {completedTasks}/{totalTasks} ({progressPct}%)
                            </span>
                          </div>
                          <div
                            className={`w-full h-1.5 rounded-full overflow-hidden ${
                              isDark ? 'bg-slate-800' : 'bg-slate-200'
                            }`}
                          >
                            <div
                              className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-300"
                              style={{ width: `${progressPct}%` }}
                            />
                          </div>
                        </div>

                        <span className="text-xs font-semibold text-indigo-400 group-hover:translate-x-0.5 transition-transform flex items-center gap-1 shrink-0">
                          Open <ChevronRight className="w-4 h-4" />
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          /* ================================================================
             VIEW MODE 2: SPLIT-SCREEN THEATER WORKSPACE
          ================================================================ */
          <div className="space-y-4">
            {/* Top Mini Video Selector Bar in Theater Mode */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border shrink-0 transition-colors ${
                  isDark
                    ? 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Grid
              </button>

              <div className="h-5 w-[1px] bg-slate-800 mx-1 shrink-0" />

              {filteredVideos.map((v) => (
                <button
                  key={v.id}
                  onClick={() => {
                    setSelectedVideoId(v.id);
                    setCurrentSeekSeconds(0);
                    setLastClickedTimestamp(null);
                  }}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all shrink-0 max-w-xs ${
                    selectedVideo?.id === v.id
                      ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300 shadow-sm'
                      : isDark
                      ? 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-slate-200'
                      : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Play
                    className={`w-3 h-3 shrink-0 ${
                      selectedVideo?.id === v.id ? 'text-indigo-400 fill-indigo-400' : ''
                    }`}
                  />
                  <span className="truncate">{v.title}</span>
                </button>
              ))}
            </div>

            {selectedVideo ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* ==========================================================
                    LEFT PANE (5 Cols): INLINE YOUTUBE PLAYER & METADATA
                ========================================================== */}
                <div className="lg:col-span-5 lg:sticky lg:top-20 space-y-4">
                  {/* Embedded YouTube IFrame Player Card */}
                  <div
                    className={`rounded-2xl border overflow-hidden shadow-xl ${
                      isDark
                        ? 'bg-slate-900 border-slate-800'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="aspect-video bg-black relative">
                      <iframe
                        ref={iframeRef}
                        key={selectedVideo.videoId}
                        src={`https://www.youtube.com/embed/${selectedVideo.videoId}?enablejsapi=1&rel=0&modestbranding=1`}
                        title={selectedVideo.title}
                        className="w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>

                    {/* Player Status & Active Timestamp Indicator Bar */}
                    <div
                      className={`px-4 py-2.5 border-b flex items-center justify-between text-xs ${
                        isDark
                          ? 'bg-slate-950/70 border-slate-800 text-slate-300'
                          : 'bg-slate-100 border-slate-200 text-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="flex h-2 w-2 relative">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500" />
                        </span>
                        <span>
                          Click any <code className="text-indigo-400 font-mono">[MM:SS]</code> badge in the summary to jump player
                        </span>
                      </div>

                      {lastClickedTimestamp && (
                        <span className="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-mono font-semibold border border-indigo-500/30">
                          Seeked: {lastClickedTimestamp}
                        </span>
                      )}
                    </div>

                    {/* Video Metadata & Controls */}
                    <div className="p-5 space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h2 className="text-lg font-bold leading-snug">
                            {selectedVideo.title}
                          </h2>
                          <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                            <span>{selectedVideo.channel}</span>
                            <span>•</span>
                            <a
                              href={selectedVideo.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-indigo-400 hover:underline"
                            >
                              Watch on YouTube <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        </div>

                        <button
                          onClick={(e) => toggleFavorite(selectedVideo, e)}
                          className={`p-2 rounded-xl border transition-colors ${
                            selectedVideo.favorite
                              ? 'bg-amber-500/15 border-amber-500/40 text-amber-400'
                              : isDark
                              ? 'bg-slate-800 border-slate-700 text-slate-400'
                              : 'bg-slate-100 border-slate-200 text-slate-500'
                          }`}
                        >
                          <Star
                            className={`w-4 h-4 ${
                              selectedVideo.favorite ? 'fill-amber-400' : ''
                            }`}
                          />
                        </button>
                      </div>

                      {/* Watch Status & Quick Actions Row */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/60">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs text-slate-400 mr-1">Status:</span>
                          {['To Watch', 'In Progress', 'Completed'].map((st) => (
                            <button
                              key={st}
                              onClick={() => updateVideoStatus(selectedVideo, st)}
                              className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
                                selectedVideo.status === st
                                  ? getStatusBadgeStyle(st)
                                  : isDark
                                  ? 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                                  : 'bg-slate-100 border-slate-200 text-slate-600'
                              }`}
                            >
                              {st}
                            </button>
                          ))}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleCopyMarkdown(selectedVideo)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                              isDark
                                ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                                : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                            }`}
                          >
                            {copiedId === selectedVideo.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                                <span>Copied MD</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copy Markdown</span>
                              </>
                            )}
                          </button>

                          <button
                            onClick={() => setDeleteConfirmVideoId(selectedVideo.id)}
                            title="Delete Video"
                            className="p-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Tag Manager */}
                      <div className="pt-2 border-t border-slate-800/60">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {(selectedVideo.tags || []).map((tag) => (
                            <span
                              key={tag}
                              className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full ${
                                isDark
                                  ? 'bg-slate-800 text-slate-300'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              #{tag}
                              <button
                                onClick={() => handleRemoveTag(tag)}
                                className="hover:text-rose-400 ml-0.5"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          ))}

                          <form onSubmit={handleAddTag} className="inline-flex items-center">
                            <input
                              type="text"
                              value={newTagInput}
                              onChange={(e) => setNewTagInput(e.target.value)}
                              placeholder="+ Add tag..."
                              className={`px-2.5 py-1 text-xs rounded-full border outline-none w-24 focus:w-32 transition-all ${
                                isDark
                                  ? 'bg-slate-950 border-slate-800 text-slate-200 focus:border-indigo-500'
                                  : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-indigo-500'
                              }`}
                            />
                          </form>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ==========================================================
                    RIGHT PANE (7 Cols): SUMMARIES, CHECKLIST & SCRATCHPAD
                ========================================================== */}
                <div
                  className={`lg:col-span-7 rounded-2xl border overflow-hidden shadow-xl ${
                    isDark
                      ? 'bg-slate-900 border-slate-800'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  {/* Primary Workspace Navigation Tabs */}
                  <div
                    className={`flex items-center justify-between px-4 pt-3 border-b ${
                      isDark
                        ? 'bg-slate-950/60 border-slate-800'
                        : 'bg-slate-100/80 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setRightPaneSection('summaries')}
                        className={`flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-all ${
                          rightPaneSection === 'summaries'
                            ? 'border-indigo-500 text-indigo-400'
                            : 'border-transparent text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <BookOpen className="w-4 h-4" />
                        <span>AI Summaries</span>
                        <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-indigo-500/20 text-indigo-300">
                          {Object.keys(selectedVideo.summaries || {}).length}
                        </span>
                      </button>

                      <button
                        onClick={() => setRightPaneSection('checklist')}
                        className={`flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-all ${
                          rightPaneSection === 'checklist'
                            ? 'border-indigo-500 text-indigo-400'
                            : 'border-transparent text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <ListChecks className="w-4 h-4" />
                        <span>Action Checklist</span>
                        <span className="px-1.5 py-0.5 text-[10px] rounded-full bg-emerald-500/20 text-emerald-300">
                          {(selectedVideo.checklist || []).filter((c) => c.completed).length}/
                          {(selectedVideo.checklist || []).length}
                        </span>
                      </button>

                      <button
                        onClick={() => setRightPaneSection('scratchpad')}
                        className={`flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-all ${
                          rightPaneSection === 'scratchpad'
                            ? 'border-indigo-500 text-indigo-400'
                            : 'border-transparent text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <Terminal className="w-4 h-4" />
                        <span>Notes & Code Scratchpad</span>
                      </button>
                    </div>
                  </div>

                  {/* TAB 1: MULTI-FORMAT SUMMARIES */}
                  {rightPaneSection === 'summaries' && (
                    <div className="p-5 sm:p-6">
                      {/* Format Sub-Tabs Bar */}
                      <div className="flex flex-wrap items-center gap-2 pb-4 mb-5 border-b border-slate-800/70">
                        {Object.keys(selectedVideo.summaries || {}).map((fmtKey) => {
                          const fmtObj =
                            SUMMARY_FORMATS.find((f) => f.id === fmtKey) || SUMMARY_FORMATS[0];
                          const IconComp = fmtObj.icon;
                          const isActive = activeSummaryFormat === fmtKey;

                          return (
                            <button
                              key={fmtKey}
                              onClick={() => setActiveSummaryFormat(fmtKey)}
                              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                                isActive
                                  ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/20'
                                  : isDark
                                  ? 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                                  : 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              <IconComp className="w-3.5 h-3.5" />
                              <span>{fmtKey}</span>
                            </button>
                          );
                        })}

                        {/* + Generate New Summary Format Button */}
                        <button
                          onClick={() => {
                            const missingFormat =
                              SUMMARY_FORMATS.find(
                                (f) => !Object.keys(selectedVideo.summaries || {}).includes(f.id)
                              )?.id || 'Step-by-Step Guide';
                            openGeneratorForExistingVideo(selectedVideo, missingFormat);
                          }}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border border-dashed border-indigo-500/40 text-indigo-400 hover:bg-indigo-500/10 transition-all"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Generate New Format</span>
                        </button>
                      </div>

                      {/* Rendered Summary Content with Interactive [MM:SS] Timestamps */}
                      <div className="min-h-[340px]">
                        <RichSummaryRenderer
                          content={
                            selectedVideo.summaries?.[activeSummaryFormat] ||
                            'No summary available for this format yet.'
                          }
                          onTimestampClick={seekToTimestamp}
                          isDark={isDark}
                        />
                      </div>

                      {/* Bottom Quick Checklist Preview Box inside Summary Tab */}
                      {(selectedVideo.checklist || []).length > 0 && (
                        <div
                          className={`mt-8 p-4 rounded-xl border ${
                            isDark
                              ? 'bg-slate-950/60 border-slate-800/90'
                              : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-3">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                              <ListChecks className="w-4 h-4" />
                              Quick Action Items from this Video
                            </h4>
                            <button
                              onClick={() => setRightPaneSection('checklist')}
                              className="text-xs text-indigo-400 hover:underline"
                            >
                              Manage Checklist →
                            </button>
                          </div>
                          <div className="space-y-2">
                            {(selectedVideo.checklist || []).slice(0, 3).map((item) => (
                              <div
                                key={item.id}
                                onClick={() => toggleChecklistItem(item.id)}
                                className="flex items-start gap-2.5 text-xs cursor-pointer group"
                              >
                                {item.completed ? (
                                  <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                                ) : (
                                  <Square className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 shrink-0 mt-0.5" />
                                )}
                                <span
                                  className={
                                    item.completed
                                      ? 'line-through text-slate-500'
                                      : isDark
                                      ? 'text-slate-300'
                                      : 'text-slate-700'
                                  }
                                >
                                  {item.text}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 2: INTERACTIVE ACTION CHECKLIST */}
                  {rightPaneSection === 'checklist' && (
                    <div className="p-5 sm:p-6 space-y-5">
                      <div>
                        <h3 className="text-base font-bold mb-1">
                          Implementation Action Checklist
                        </h3>
                        <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                          Track your execution of the actionable advice from this video.
                        </p>
                      </div>

                      {/* Add New Action Item Input */}
                      <form onSubmit={addChecklistItem} className="flex gap-2">
                        <input
                          type="text"
                          value={newChecklistItemText}
                          onChange={(e) => setNewChecklistItemText(e.target.value)}
                          placeholder="Add a concrete next step or implementation task..."
                          className={`flex-1 px-3.5 py-2 text-sm rounded-xl border outline-none ${
                            isDark
                              ? 'bg-slate-950 border-slate-800 text-slate-100 focus:border-indigo-500'
                              : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-indigo-500'
                          }`}
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shrink-0"
                        >
                          + Add Step
                        </button>
                      </form>

                      {/* Checklist Items */}
                      <div className="space-y-2.5">
                        {(selectedVideo.checklist || []).map((item) => (
                          <div
                            key={item.id}
                            className={`flex items-start justify-between gap-3 p-3.5 rounded-xl border transition-all ${
                              item.completed
                                ? isDark
                                  ? 'bg-emerald-950/20 border-emerald-500/20'
                                  : 'bg-emerald-50 border-emerald-200'
                                : isDark
                                ? 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                                : 'bg-slate-50 border-slate-200'
                            }`}
                          >
                            <button
                              onClick={() => toggleChecklistItem(item.id)}
                              className="flex items-start gap-3 text-left flex-1"
                            >
                              {item.completed ? (
                                <CheckSquare className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                              ) : (
                                <Square className="w-5 h-5 text-slate-400 hover:text-indigo-400 shrink-0 mt-0.5" />
                              )}
                              <span
                                className={`text-sm leading-relaxed ${
                                  item.completed
                                    ? 'line-through text-slate-500'
                                    : isDark
                                    ? 'text-slate-200'
                                    : 'text-slate-800'
                                }`}
                              >
                                {item.text}
                              </span>
                            </button>

                            <button
                              onClick={() => deleteChecklistItem(item.id)}
                              className="text-slate-500 hover:text-rose-400 p-1"
                              title="Remove item"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* TAB 3: PERSONAL NOTES & CODE/PROMPT SCRATCHPAD */}
                  {rightPaneSection === 'scratchpad' && (
                    <div className="p-5 sm:p-6 space-y-5">
                      {/* Personal Notes with Timestamp Support */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
                            <FileText className="w-4 h-4" />
                            Personal Notes (Supports [MM:SS] Timestamps)
                          </label>
                        </div>
                        <textarea
                          rows={4}
                          value={selectedVideo.notes || ''}
                          onChange={(e) =>
                            saveVideoUpdate({ ...selectedVideo, notes: e.target.value })
                          }
                          placeholder="Jot down your thoughts, architecture ideas, or timestamps like [04:30]..."
                          className={`w-full p-3.5 text-sm rounded-xl border outline-none leading-relaxed ${
                            isDark
                              ? 'bg-slate-950 border-slate-800 text-slate-200 focus:border-indigo-500'
                              : 'bg-slate-50 border-slate-300 text-slate-800 focus:border-indigo-500'
                          }`}
                        />
                        {selectedVideo.notes && (
                          <div
                            className={`mt-2 p-3 rounded-xl border ${
                              isDark
                                ? 'bg-slate-950/50 border-slate-800/80'
                                : 'bg-slate-100 border-slate-200'
                            }`}
                          >
                            <div className="text-[11px] font-semibold text-slate-400 mb-1">
                              Interactive Preview (Click any timestamp to jump video):
                            </div>
                            <RichSummaryRenderer
                              content={selectedVideo.notes}
                              onTimestampClick={seekToTimestamp}
                              isDark={isDark}
                            />
                          </div>
                        )}
                      </div>

                      {/* Code / CLI / System Prompt Scratchpad */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                            <Code className="w-4 h-4" />
                            CLI Commands, Code & System Prompt Scratchpad
                          </label>
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(selectedVideo.codeSnippet || '');
                              showToast('Copied snippet to clipboard!');
                            }}
                            className="text-xs text-indigo-400 hover:underline flex items-center gap-1"
                          >
                            <Copy className="w-3 h-3" /> Copy Snippet
                          </button>
                        </div>
                        <textarea
                          rows={8}
                          value={selectedVideo.codeSnippet || ''}
                          onChange={(e) =>
                            saveVideoUpdate({ ...selectedVideo, codeSnippet: e.target.value })
                          }
                          placeholder="# Paste terminal commands, Unity CLI flags, or Claude system prompts here..."
                          className="w-full p-4 text-xs font-mono rounded-xl border bg-slate-950 border-slate-800 text-amber-300 outline-none focus:border-indigo-500 leading-relaxed"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        )}
      </main>

      {/* ====================================================================
          MODAL 1: REQUEST AI SUMMARY / ADD FORMAT GENERATOR
      ==================================================================== */}
      {isGeneratorModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <div
            className={`w-full max-w-2xl rounded-2xl border shadow-2xl overflow-hidden my-8 ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            {/* Modal Header */}
            <div className="px-6 py-4 bg-gradient-to-r from-indigo-600/20 via-violet-600/15 to-transparent border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-indigo-600 text-white">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold">Request AI Video Summary</h3>
                  <p className="text-xs text-slate-400">
                    Generate a structured summary with clickable [MM:SS] timestamps or import from chat
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsGeneratorModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleGenerateOrSaveSummary} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
              {/* YouTube URL & Auto-Metadata */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                <div className="sm:col-span-7">
                  <label className="block text-xs font-semibold mb-1">
                    YouTube Video URL or ID *
                  </label>
                  <input
                    type="text"
                    required
                    value={genUrl}
                    onChange={(e) => handleUrlInputChange(e.target.value)}
                    placeholder="https://youtu.be/XxWqn2QB-oM"
                    className={`w-full px-3.5 py-2 text-sm rounded-xl border outline-none ${
                      isDark
                        ? 'bg-slate-950 border-slate-800 text-slate-100 focus:border-indigo-500'
                        : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                </div>
                <div className="sm:col-span-5">
                  <label className="block text-xs font-semibold mb-1">
                    Tags (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={genTags}
                    onChange={(e) => setGenTags(e.target.value)}
                    placeholder="AI Workflows, Unity, CLI"
                    className={`w-full px-3.5 py-2 text-sm rounded-xl border outline-none ${
                      isDark
                        ? 'bg-slate-950 border-slate-800 text-slate-100 focus:border-indigo-500'
                        : 'bg-slate-50 border-slate-300 text-slate-900'
                    }`}
                  />
                </div>
              </div>

              {/* Video Title (Auto-populated via Noembed when URL is entered) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold">Video Title</label>
                  {isFetchingMeta && (
                    <span className="text-[11px] text-indigo-400 flex items-center gap-1">
                      <RefreshCw className="w-3 h-3 animate-spin" /> Auto-fetching YouTube title...
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  value={genTitle}
                  onChange={(e) => setGenTitle(e.target.value)}
                  placeholder="Auto-filled from YouTube URL or enter custom title..."
                  className={`w-full px-3.5 py-2 text-sm rounded-xl border outline-none ${
                    isDark
                      ? 'bg-slate-950 border-slate-800 text-slate-100 focus:border-indigo-500'
                      : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                />
              </div>

              {/* Summary Format Selector (The 6 Core Formats from Previous Chat) */}
              <div>
                <label className="block text-xs font-semibold mb-2">
                  Choose Summary Format (Adds as a tab if video already exists)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {SUMMARY_FORMATS.map((fmt) => {
                    const IconComp = fmt.icon;
                    const isSelected = genFormat === fmt.id;
                    return (
                      <div
                        key={fmt.id}
                        onClick={() => setGenFormat(fmt.id)}
                        className={`p-3 rounded-xl border cursor-pointer transition-all flex items-start gap-3 ${
                          isSelected
                            ? 'bg-indigo-600/15 border-indigo-500 ring-1 ring-indigo-500'
                            : isDark
                            ? 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                            : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className={`p-2 rounded-lg border ${fmt.color} shrink-0 mt-0.5`}>
                          <IconComp className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold">{fmt.label}</div>
                          <div className="text-[11px] text-slate-400 leading-snug mt-0.5">
                            {fmt.description}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Custom Focus / Question Input */}
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Custom Focus or Specific Question (Optional)
                </label>
                <input
                  type="text"
                  value={genCustomFocus}
                  onChange={(e) => setGenCustomFocus(e.target.value)}
                  placeholder="e.g., Focus on CLI flags, or How do I apply the Night Test to my service?"
                  className={`w-full px-3.5 py-2 text-sm rounded-xl border outline-none ${
                    isDark
                      ? 'bg-slate-950 border-slate-800 text-slate-100 focus:border-indigo-500'
                      : 'bg-slate-50 border-slate-300 text-slate-900'
                  }`}
                />
              </div>

              {/* Mode Switcher: Generate via AI vs Paste Existing Summary */}
              <div className="pt-2 border-t border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setGenMode('ai')}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                        genMode === 'ai'
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      Generate with Built-in Gemini AI
                    </button>
                    <button
                      type="button"
                      onClick={() => setGenMode('paste')}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                        genMode === 'paste'
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      Paste Summary from Chat
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyPromptForChat}
                    className="text-xs text-indigo-400 hover:underline flex items-center gap-1"
                  >
                    <Copy className="w-3 h-3" /> Copy Prompt for Main Chat
                  </button>
                </div>

                {genMode === 'ai' ? (
                  <div>
                    <button
                      type="button"
                      onClick={() => setShowAdvancedContext(!showAdvancedContext)}
                      className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1 mb-2"
                    >
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform ${
                          showAdvancedContext ? 'rotate-180' : ''
                        }`}
                      />
                      Optional: Paste YouTube Transcript / Raw Notes for 100% Exact Timestamps
                    </button>
                    {showAdvancedContext && (
                      <textarea
                        rows={4}
                        value={genTranscript}
                        onChange={(e) => setGenTranscript(e.target.value)}
                        placeholder="Paste raw YouTube transcript or video description chapters here so Gemini can extract exact [MM:SS] markers..."
                        className={`w-full p-3 text-xs rounded-xl border outline-none font-mono ${
                          isDark
                            ? 'bg-slate-950 border-slate-800 text-slate-200'
                            : 'bg-slate-50 border-slate-300 text-slate-800'
                        }`}
                      />
                    )}
                  </div>
                ) : (
                  <textarea
                    rows={5}
                    value={genExternalSummary}
                    onChange={(e) => setGenExternalSummary(e.target.value)}
                    placeholder="Paste a summary from our chat here (any [MM:SS] timestamps will automatically become clickable player buttons!)..."
                    className={`w-full p-3 text-xs rounded-xl border outline-none ${
                      isDark
                        ? 'bg-slate-950 border-slate-800 text-slate-200'
                        : 'bg-slate-50 border-slate-300 text-slate-800'
                    }`}
                  />
                )}
              </div>

              {/* Submit Footer */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsGeneratorModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300 hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isGeneratingAI}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-lg shadow-indigo-600/30 disabled:opacity-50"
                >
                  {isGeneratingAI ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Generating {genFormat}...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>
                        {genMode === 'paste'
                          ? 'Save Summary to Dashboard'
                          : `Generate ${genFormat}`}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL 2: JSON BACKUP / EXPORT & IMPORT DRAWER
      ==================================================================== */}
      {isBackupModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div
            className={`w-full max-w-lg rounded-2xl border p-6 shadow-2xl space-y-4 ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold flex items-center gap-2">
                <Database className="w-4 h-4 text-indigo-400" />
                Library Data Backup & JSON Sync
              </h3>
              <button
                onClick={() => setIsBackupModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Export your entire video summary library (including multi-format tabs, action checklists, and code scratchpads) as a portable JSON file, or restore from a backup.
            </p>

            <button
              onClick={handleExportJson}
              className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-md"
            >
              <Download className="w-4 h-4" />
              Download Full Library Backup (.JSON)
            </button>

            <div className="pt-3 border-t border-slate-800 space-y-2">
              <label className="block text-xs font-semibold">
                Restore / Import Library from JSON
              </label>
              <textarea
                rows={4}
                value={importJsonText}
                onChange={(e) => setImportJsonText(e.target.value)}
                placeholder="Paste exported JSON array here..."
                className={`w-full p-3 text-xs font-mono rounded-xl border outline-none ${
                  isDark
                    ? 'bg-slate-950 border-slate-800 text-slate-200'
                    : 'bg-slate-50 border-slate-300 text-slate-800'
                }`}
              />
              <button
                onClick={handleImportJson}
                disabled={!importJsonText.trim()}
                className="w-full py-2 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 text-xs font-semibold flex items-center justify-center gap-2"
              >
                <Upload className="w-4 h-4" />
                Import JSON Library
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          MODAL 3: CUSTOM DELETE CONFIRMATION MODAL (No Browser Alert)
      ==================================================================== */}
      {deleteConfirmVideoId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div
            className={`w-full max-w-sm rounded-2xl border p-6 shadow-2xl space-y-4 ${
              isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}
          >
            <div className="flex items-center gap-3 text-rose-400">
              <AlertCircle className="w-6 h-6 shrink-0" />
              <h3 className="text-base font-bold">Remove Video from Library?</h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              This will remove the video, its multi-format summaries, checklist progress, and scratchpad notes.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setDeleteConfirmVideoId(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 text-slate-300"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteVideo(deleteConfirmVideoId)}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white"
              >
                Delete Video
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
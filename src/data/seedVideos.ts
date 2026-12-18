import type { VideoEntry } from '../types/video';

export const INITIAL_VIDEOS: VideoEntry[] = [
  {
    id: 'XxWqn2QB-oM',
    videoId: 'XxWqn2QB-oM',
    url: 'https://youtu.be/XxWqn2QB-oM',
    title:
      'Building an AI-Leveraged Service Business ("The Night Test" & Claude Automation)',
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
* **[16:10] The 85/15 Rule:** Where AI stops and human taste/QA takes over.`,
    },
    checklist: [
      {
        id: 'c1-1',
        text: "Audit current service offerings against 'The Night Test' (can it be done at 2 AM with zero live calls?)",
        completed: true,
      },
      {
        id: 'c1-2',
        text: 'Standardize async client intake form to capture brand voice, examples, and goals up front',
        completed: true,
      },
      {
        id: 'c1-3',
        text: 'Create a dedicated Claude Project with golden-standard few-shot deliverable examples',
        completed: false,
      },
      {
        id: 'c1-4',
        text: 'Split fulfillment workflow into a 3-step prompt chain (Research -> Draft -> Polish)',
        completed: false,
      },
      {
        id: 'c1-5',
        text: 'Record a reusable 3-minute Loom delivery template for client handoffs',
        completed: false,
      },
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
</instructions>`,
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
* **Stack Your Unfair Advantage [11:40]:** Don't abandon your existing technical background—use AI to automate the tedious 60% of your existing domain.`,
    },
    checklist: [
      {
        id: 'c2-1',
        text: 'Select primary AI Archetype/Class and pause unrelated tool-hopping for 30 days',
        completed: true,
      },
      {
        id: 'c2-2',
        text: 'Master core LLM primitives: structured JSON schemas, system prompts, and CLI scripting',
        completed: true,
      },
      {
        id: 'c2-3',
        text: 'Build 1 end-to-end automated workflow repository as tangible proof-of-work',
        completed: true,
      },
      {
        id: 'c2-4',
        text: 'Create a personal knowledge dashboard to track and apply tutorial takeaways',
        completed: true,
      },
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
};`,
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
   Run automated tests before committing any generated C# script or prefab modification.`,
    },
    checklist: [
      {
        id: 'c3-1',
        text: 'Create Editor/AutomationCLI.cs with static entry points for -executeMethod',
        completed: true,
      },
      {
        id: 'c3-2',
        text: 'Configure headless Unity CLI execution flags (-batchmode -nographics -quit -logFile -)',
        completed: true,
      },
      {
        id: 'c3-3',
        text: 'Replace flaky MCP socket queries with deterministic CLI scene validation scripts',
        completed: false,
      },
      {
        id: 'c3-4',
        text: 'Add automated EditMode test runner check to the agent verification loop',
        completed: false,
      },
    ],
    notes: `Remember at [09:55]: If Unity is already open in GUI mode, running a second instance on the same project folder will fail with a lockfile error unless you use a dedicated build/test clone or trigger via a lightweight local HTTP/watcher hook.`,
    codeSnippet: `# Run Unity Headless CLI Method & Stream Logs to Terminal
/Applications/Unity/Hub/Editor/6000.0.23f1/Unity.app/Contents/MacOS/Unity \\
  -batchmode \\
  -nographics \\
  -quit \\
  -projectPath "$(pwd)" \\
  -executeMethod AutomationCLI.ValidateAndBuildScene \\
  -logFile -`,
  },
];

export function cloneSeedVideos(): VideoEntry[] {
  return INITIAL_VIDEOS.map((video) => ({
    ...video,
    tags: [...video.tags],
    summaries: { ...video.summaries },
    checklist: video.checklist.map((item) => ({ ...item })),
  }));
}

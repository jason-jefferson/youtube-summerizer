import { SUMMARY_FORMATS } from '../data/summaryFormats';
import type {
  GeminiSettings,
  GeneratedSummaryResult,
  SummaryFormatId,
} from '../types/video';
import { isValidYouTubeId } from '../utils/youtube';

export const DEFAULT_GEMINI_MODEL = 'gemini-3-flash-preview';

export class GeminiConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'GeminiConfigError';
  }
}

export interface ResolvedGeminiConfig {
  apiKey: string;
  model: string;
  keySource: 'settings' | 'env' | 'none';
  modelSource: 'settings' | 'env' | 'default';
}

export function resolveGeminiConfig(
  settings: GeminiSettings
): ResolvedGeminiConfig {
  const overrideKey = settings.apiKeyOverride.trim();
  const envKey = (import.meta.env.VITE_GEMINI_API_KEY || '').trim();

  const overrideModel = settings.modelOverride.trim();
  const envModel = (import.meta.env.VITE_GEMINI_MODEL || '').trim();

  const apiKey = overrideKey || envKey;
  const keySource = overrideKey ? 'settings' : envKey ? 'env' : 'none';

  const model = overrideModel || envModel || DEFAULT_GEMINI_MODEL;
  const modelSource = overrideModel
    ? 'settings'
    : envModel
    ? 'env'
    : 'default';

  return { apiKey, model, keySource, modelSource };
}

export async function fetchWithRetry<T = unknown>(
  url: string,
  options: RequestInit,
  retries = 3
): Promise<T> {
  let delay = 1000;
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, options);
      if (res.ok) return (await res.json()) as T;
      if (res.status !== 429 && res.status < 500) {
        const errText = await res.text();
        throw new Error(`API Error (${res.status}): ${errText}`);
      }
      if (i === retries - 1) {
        const errText = await res.text();
        throw new Error(`API Error (${res.status}): ${errText}`);
      }
    } catch (err) {
      if (i === retries - 1) throw err;
    }
    await new Promise((r) => setTimeout(r, delay));
    delay *= 2;
  }
  throw new Error('Request failed after retries.');
}

interface GeminiGenerateContentResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
}

function parseGeminiJsonPayload(
  rawText: string,
  format: SummaryFormatId,
  title: string
): GeneratedSummaryResult {
  const stripped = rawText.replace(/```json\s*|```/gi, '').trim();
  const jsonStart = stripped.indexOf('{');
  const jsonEnd = stripped.lastIndexOf('}');
  const jsonCandidate =
    jsonStart !== -1 && jsonEnd > jsonStart
      ? stripped.slice(jsonStart, jsonEnd + 1)
      : stripped;

  const parsed = JSON.parse(jsonCandidate) as {
    summaryMarkdown?: unknown;
    actionItems?: unknown;
    codeOrPromptSnippet?: unknown;
    suggestedTags?: unknown;
  };

  return {
    summaryMarkdown:
      typeof parsed.summaryMarkdown === 'string' && parsed.summaryMarkdown.trim()
        ? parsed.summaryMarkdown.trim()
        : `### ${format} [00:00]\n* **Core Overview [01:15]:** Summary generated for ${title}.`,
    actionItems: Array.isArray(parsed.actionItems)
      ? parsed.actionItems.filter((x): x is string => typeof x === 'string')
      : [],
    codeOrPromptSnippet:
      typeof parsed.codeOrPromptSnippet === 'string'
        ? parsed.codeOrPromptSnippet
        : '',
    suggestedTags: Array.isArray(parsed.suggestedTags)
      ? parsed.suggestedTags.filter((x): x is string => typeof x === 'string')
      : [],
  };
}

export interface GenerateVideoSummaryParams {
  videoId: string;
  url: string;
  title: string;
  channel: string;
  format: SummaryFormatId;
  customFocus?: string;
  transcript?: string;
  settings: GeminiSettings;
}

export async function generateVideoSummary(
  params: GenerateVideoSummaryParams
): Promise<GeneratedSummaryResult> {
  const { apiKey, model } = resolveGeminiConfig(params.settings);
  if (!apiKey) {
    throw new GeminiConfigError(
      'No Gemini API key configured. Add one in Settings or .env.local, or use Paste Summary mode.'
    );
  }

  const formatObj =
    SUMMARY_FORMATS.find((f) => f.id === params.format) || SUMMARY_FORMATS[0];

  const systemPrompt = `You are an expert technical knowledge curator and YouTube video analyst.
Generate a comprehensive, high-signal "${params.format}" summary (${formatObj.description}).
Formatting Rules:
1. For "summaryMarkdown", use clean Markdown with "### Section Heading [MM:SS]" and bullet points ("* **Concept [MM:SS]:** explanation").
2. ALWAYS include realistic or exact "[MM:SS]" timestamps throughout the summary so the user can click them in the dashboard player.
3. For "actionItems", extract 4 to 5 concrete, specific, actionable checklist items the user can check off as they implement the video's advice.
4. For "codeOrPromptSnippet", provide a helpful CLI command, code template, or system prompt template inspired by the video topic.
Return valid JSON matching the requested schema.`;

  const targetUrl = isValidYouTubeId(params.videoId)
    ? `https://www.youtube.com/watch?v=${params.videoId}`
    : params.url || params.title;

  const userQuery = `Analyze and summarize this YouTube video:
- URL: ${targetUrl}
- Video Title: ${params.title}
- Channel: ${params.channel}
- Requested Summary Format: ${params.format}
${params.customFocus ? `- Custom User Question / Focus: ${params.customFocus}` : ''}
${
  params.transcript
    ? `- Provided Transcript / Notes Context:\n${params.transcript}`
    : 'Use your knowledge and Google Search grounding on the video URL/title/topic to provide an accurate, deeply practical breakdown with [MM:SS] timestamps.'
}

Respond ONLY with a valid JSON object containing these keys:
{
  "summaryMarkdown": "string with markdown and [MM:SS] timestamps",
  "actionItems": ["string 1", "string 2", "string 3", "string 4"],
  "codeOrPromptSnippet": "string containing useful prompt, CLI command, or code snippet",
  "suggestedTags": ["tag1", "tag2"]
}`;

  // Note: When deploying to Cloud Run for shared/public access, swap this direct
  // client-side call for a server-side POST /api/summarize proxy so the API key
  // stays in Secret Manager / server env vars.
  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const basePayload = {
    contents: [{ parts: [{ text: userQuery }] }],
    tools: [{ google_search: {} }],
    systemInstruction: { parts: [{ text: systemPrompt }] },
  };

  let result: GeminiGenerateContentResponse;
  try {
    result = await fetchWithRetry<GeminiGenerateContentResponse>(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...basePayload,
        generationConfig: { responseMimeType: 'application/json' },
      }),
    });
  } catch (err) {
    // Fallback if a model/endpoint rejects responseMimeType alongside google_search
    if (err instanceof Error && err.message.includes('API Error (400)')) {
      result = await fetchWithRetry<GeminiGenerateContentResponse>(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(basePayload),
      });
    } else {
      throw err;
    }
  }

  const rawText = result?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
  return parseGeminiJsonPayload(rawText, params.format, params.title);
}

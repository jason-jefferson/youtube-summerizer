import { WATCH_STATUSES } from '../data/summaryFormats';
import type { ChecklistItem, VideoEntry, WatchStatus } from '../types/video';
import { extractYouTubeId, isValidYouTubeId } from './youtube';

export type ImportValidationResult =
  | { ok: true; videos: VideoEntry[]; warnings: string[] }
  | { ok: false; error: string };

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function normalizeStatus(raw: unknown, index: number, warnings: string[]): WatchStatus {
  if (typeof raw === 'string' && WATCH_STATUSES.includes(raw as WatchStatus)) {
    return raw as WatchStatus;
  }
  if (typeof raw === 'string' && raw.trim() !== '') {
    warnings.push(`Entry #${index + 1}: unknown status "${raw}", defaulted to "To Watch".`);
  }
  return 'To Watch';
}

function normalizeAddedAt(raw: unknown): string {
  if (typeof raw === 'string' && raw.trim() !== '') {
    const parsed = Date.parse(raw);
    if (!Number.isNaN(parsed)) {
      return new Date(parsed).toISOString();
    }
  }
  return new Date().toISOString();
}

function normalizeTags(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string') {
      const clean = item.trim();
      if (clean && !seen.has(clean)) {
        seen.add(clean);
        tags.push(clean);
      }
    }
  }
  return tags;
}

function normalizeSummaries(raw: unknown): Record<string, string> {
  if (!isPlainObject(raw)) return {};
  const summaries: Record<string, string> = {};
  for (const [key, val] of Object.entries(raw)) {
    if (key.trim() && typeof val === 'string') {
      summaries[key] = val;
    }
  }
  return summaries;
}

function normalizeChecklist(raw: unknown, videoId: string): ChecklistItem[] {
  if (!Array.isArray(raw)) return [];
  const items: ChecklistItem[] = [];
  raw.forEach((entry, idx) => {
    if (!isPlainObject(entry)) return;
    const text = typeof entry.text === 'string' ? entry.text.trim() : '';
    if (!text) return;
    const id =
      typeof entry.id === 'string' && entry.id.trim()
        ? entry.id.trim()
        : `chk-${videoId}-${idx + 1}`;
    items.push({
      id,
      text,
      completed: Boolean(entry.completed),
    });
  });
  return items;
}

export function validateAndNormalizeVideoImport(raw: unknown): ImportValidationResult {
  if (!Array.isArray(raw)) {
    return {
      ok: false,
      error: 'Library JSON must be a top-level array of video objects.',
    };
  }

  if (raw.length === 0) {
    return {
      ok: false,
      error: 'Library JSON array is empty. Provide at least one video entry.',
    };
  }

  const warnings: string[] = [];
  const seenIds = new Set<string>();
  const videos: VideoEntry[] = [];

  for (let i = 0; i < raw.length; i++) {
    const item = raw[i];
    if (!isPlainObject(item)) {
      return {
        ok: false,
        error: `Entry #${i + 1} must be a JSON object.`,
      };
    }

    const rawId = typeof item.id === 'string' ? item.id.trim() : '';
    const rawVideoId = typeof item.videoId === 'string' ? item.videoId.trim() : '';
    const rawTitle = typeof item.title === 'string' ? item.title.trim() : '';
    const rawUrl = typeof item.url === 'string' ? item.url.trim() : '';

    if (!rawTitle && !rawId && !rawVideoId) {
      return {
        ok: false,
        error: `Entry #${i + 1} is missing a required "title", "id", or "videoId".`,
      };
    }

    const extractedFromUrl = extractYouTubeId(rawUrl);
    const videoId = rawVideoId || extractedFromUrl || rawId || `custom-${i + 1}`;
    const id = rawId || videoId;

    if (seenIds.has(id)) {
      warnings.push(`Skipped duplicate video entry with id "${id}".`);
      continue;
    }
    seenIds.add(id);

    const normalizedUrl =
      rawUrl || (isValidYouTubeId(videoId) ? `https://youtu.be/${videoId}` : '');

    videos.push({
      id,
      videoId,
      url: normalizedUrl,
      title: rawTitle || `YouTube Video (${videoId})`,
      channel:
        typeof item.channel === 'string' && item.channel.trim()
          ? item.channel.trim()
          : 'YouTube Creator',
      duration:
        typeof item.duration === 'string' && item.duration.trim()
          ? item.duration.trim()
          : 'Video',
      addedAt: normalizeAddedAt(item.addedAt),
      status: normalizeStatus(item.status, i, warnings),
      favorite: Boolean(item.favorite),
      tags: normalizeTags(item.tags),
      summaries: normalizeSummaries(item.summaries),
      checklist: normalizeChecklist(item.checklist, id),
      notes: typeof item.notes === 'string' ? item.notes : '',
      codeSnippet: typeof item.codeSnippet === 'string' ? item.codeSnippet : '',
    });
  }

  return { ok: true, videos, warnings };
}

export function parseVideosJson(jsonText: string): ImportValidationResult {
  const trimmed = jsonText.trim();
  if (!trimmed) {
    return { ok: false, error: 'Please paste JSON or upload a .json backup file.' };
  }

  try {
    const parsed: unknown = JSON.parse(trimmed);
    return validateAndNormalizeVideoImport(parsed);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid JSON syntax';
    return { ok: false, error: `Invalid JSON: ${message}` };
  }
}

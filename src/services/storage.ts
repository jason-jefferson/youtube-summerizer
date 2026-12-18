import { cloneSeedVideos } from '../data/seedVideos';
import type { GeminiSettings, ThemeMode, VideoEntry } from '../types/video';
import { validateAndNormalizeVideoImport } from '../utils/validation';

export const STORAGE_KEYS = {
  VIDEOS: 'yt-ai-hub:videos:v1',
  THEME: 'yt-ai-hub:theme:v1',
  GEMINI_SETTINGS: 'yt-ai-hub:gemini-settings:v1',
} as const;

function getSafeStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadLocalVideos(): VideoEntry[] {
  const storage = getSafeStorage();
  if (!storage) return cloneSeedVideos();

  try {
    const raw = storage.getItem(STORAGE_KEYS.VIDEOS);
    if (!raw) return cloneSeedVideos();
    const parsed: unknown = JSON.parse(raw);
    const result = validateAndNormalizeVideoImport(parsed);
    if (result.ok) {
      return result.videos;
    }
    return cloneSeedVideos();
  } catch {
    return cloneSeedVideos();
  }
}

export function saveLocalVideos(videos: VideoEntry[]): boolean {
  const storage = getSafeStorage();
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEYS.VIDEOS, JSON.stringify(videos));
    return true;
  } catch {
    return false;
  }
}

export function resetLocalVideosToSeed(): VideoEntry[] {
  const seeded = cloneSeedVideos();
  saveLocalVideos(seeded);
  return seeded;
}

export function loadTheme(): ThemeMode {
  const storage = getSafeStorage();
  if (!storage) return 'dark';
  try {
    return storage.getItem(STORAGE_KEYS.THEME) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function saveTheme(theme: ThemeMode): void {
  const storage = getSafeStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEYS.THEME, theme);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

const DEFAULT_GEMINI_SETTINGS: GeminiSettings = {
  apiKeyOverride: '',
  modelOverride: '',
};

export function loadGeminiSettings(): GeminiSettings {
  const storage = getSafeStorage();
  if (!storage) return { ...DEFAULT_GEMINI_SETTINGS };
  try {
    const raw = storage.getItem(STORAGE_KEYS.GEMINI_SETTINGS);
    if (!raw) return { ...DEFAULT_GEMINI_SETTINGS };
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed === 'object' && parsed !== null) {
      const obj = parsed as Record<string, unknown>;
      return {
        apiKeyOverride:
          typeof obj.apiKeyOverride === 'string' ? obj.apiKeyOverride.trim() : '',
        modelOverride:
          typeof obj.modelOverride === 'string' ? obj.modelOverride.trim() : '',
      };
    }
    return { ...DEFAULT_GEMINI_SETTINGS };
  } catch {
    return { ...DEFAULT_GEMINI_SETTINGS };
  }
}

export function saveGeminiSettings(settings: GeminiSettings): void {
  const storage = getSafeStorage();
  if (!storage) return;
  try {
    storage.setItem(
      STORAGE_KEYS.GEMINI_SETTINGS,
      JSON.stringify({
        apiKeyOverride: settings.apiKeyOverride.trim(),
        modelOverride: settings.modelOverride.trim(),
      })
    );
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function clearGeminiSettings(): GeminiSettings {
  const storage = getSafeStorage();
  if (storage) {
    try {
      storage.removeItem(STORAGE_KEYS.GEMINI_SETTINGS);
    } catch {
      // Ignore storage errors
    }
  }
  return { ...DEFAULT_GEMINI_SETTINGS };
}

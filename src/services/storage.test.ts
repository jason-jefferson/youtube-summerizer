import { beforeEach, describe, expect, it } from 'vitest';
import { INITIAL_VIDEOS } from '../data/seedVideos';
import {
  clearGeminiSettings,
  loadGeminiSettings,
  loadLocalVideos,
  loadTheme,
  resetLocalVideosToSeed,
  saveGeminiSettings,
  saveLocalVideos,
  saveTheme,
  STORAGE_KEYS,
} from './storage';

describe('storage service', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('falls back to INITIAL_VIDEOS when localStorage is empty or corrupted', () => {
    const initial = loadLocalVideos();
    expect(initial).toHaveLength(INITIAL_VIDEOS.length);
    expect(initial[0].id).toBe(INITIAL_VIDEOS[0].id);

    window.localStorage.setItem(STORAGE_KEYS.VIDEOS, '{corrupted json');
    const recovered = loadLocalVideos();
    expect(recovered).toHaveLength(INITIAL_VIDEOS.length);
  });

  it('round-trips saved videos and resets cleanly back to seed data', () => {
    const custom = [
      {
        ...INITIAL_VIDEOS[0],
        id: 'custom-test-1',
        title: 'Custom Saved Video',
      },
    ];
    expect(saveLocalVideos(custom)).toBe(true);

    const loaded = loadLocalVideos();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].title).toBe('Custom Saved Video');

    const reset = resetLocalVideosToSeed();
    expect(reset).toHaveLength(INITIAL_VIDEOS.length);
    expect(loadLocalVideos()).toHaveLength(INITIAL_VIDEOS.length);
  });

  it('persists theme mode and Gemini settings overrides', () => {
    expect(loadTheme()).toBe('dark');
    saveTheme('light');
    expect(loadTheme()).toBe('light');

    saveGeminiSettings({
      apiKeyOverride: '  test-key-123  ',
      modelOverride: '  gemini-2.5-flash  ',
    });
    expect(loadGeminiSettings()).toEqual({
      apiKeyOverride: 'test-key-123',
      modelOverride: 'gemini-2.5-flash',
    });

    expect(clearGeminiSettings()).toEqual({
      apiKeyOverride: '',
      modelOverride: '',
    });
    expect(loadGeminiSettings()).toEqual({
      apiKeyOverride: '',
      modelOverride: '',
    });
  });
});

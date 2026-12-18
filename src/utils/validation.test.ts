import { describe, expect, it } from 'vitest';
import { parseVideosJson, validateAndNormalizeVideoImport } from './validation';

describe('validateAndNormalizeVideoImport & parseVideosJson', () => {
  it('parses and normalizes a valid backup JSON array', () => {
    const raw = JSON.stringify([
      {
        url: 'https://www.youtube.com/watch?v=XxWqn2QB-oM',
        title: 'Test Video',
        tags: ['AI', 'AI', '  Workflows  '],
        checklist: [{ text: 'Step 1', completed: true }, { text: '   ' }],
      },
    ]);

    const result = parseVideosJson(raw);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.videos).toHaveLength(1);
    expect(result.videos[0].id).toBe('XxWqn2QB-oM');
    expect(result.videos[0].videoId).toBe('XxWqn2QB-oM');
    expect(result.videos[0].status).toBe('To Watch');
    expect(result.videos[0].tags).toEqual(['AI', 'Workflows']);
    expect(result.videos[0].checklist).toEqual([
      { id: 'chk-XxWqn2QB-oM-1', text: 'Step 1', completed: true },
    ]);
  });

  it('rejects malformed JSON, non-arrays, empty arrays, and entries missing identifiers', () => {
    expect(parseVideosJson('')).toEqual({
      ok: false,
      error: 'Please paste JSON or upload a .json backup file.',
    });

    const badSyntax = parseVideosJson('{not valid json');
    expect(badSyntax.ok).toBe(false);

    expect(validateAndNormalizeVideoImport({})).toEqual({
      ok: false,
      error: 'Library JSON must be a top-level array of video objects.',
    });

    expect(validateAndNormalizeVideoImport([])).toEqual({
      ok: false,
      error: 'Library JSON array is empty. Provide at least one video entry.',
    });

    expect(validateAndNormalizeVideoImport([{ channel: 'Only channel' }])).toEqual({
      ok: false,
      error: 'Entry #1 is missing a required "title", "id", or "videoId".',
    });
  });

  it('normalizes unknown watch status and deduplicates entries by id', () => {
    const result = validateAndNormalizeVideoImport([
      { id: 'v1', title: 'First', status: 'Archived' },
      { id: 'v1', title: 'Duplicate' },
    ]);

    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.videos).toHaveLength(1);
    expect(result.videos[0].title).toBe('First');
    expect(result.videos[0].status).toBe('To Watch');
    expect(result.warnings).toHaveLength(2);
  });
});

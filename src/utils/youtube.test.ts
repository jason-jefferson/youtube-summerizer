import { describe, expect, it } from 'vitest';
import {
  buildYouTubeEmbedUrl,
  buildYouTubeThumbnailCandidates,
  buildYouTubeThumbnailUrl,
  extractYouTubeId,
  formatSecondsToTimestamp,
  isSafeHttpUrl,
  isValidYouTubeId,
  parseTimestampToSeconds,
} from './youtube';

describe('extractYouTubeId & isValidYouTubeId', () => {
  it('accepts raw 11-character YouTube IDs', () => {
    expect(isValidYouTubeId('XxWqn2QB-oM')).toBe(true);
    expect(extractYouTubeId('XxWqn2QB-oM')).toBe('XxWqn2QB-oM');
  });

  it('extracts IDs from standard YouTube URL formats', () => {
    expect(
      extractYouTubeId('https://www.youtube.com/watch?v=XxWqn2QB-oM&t=42s')
    ).toBe('XxWqn2QB-oM');
    expect(extractYouTubeId('https://youtu.be/mn0agTT8lG8?si=abc123')).toBe(
      'mn0agTT8lG8'
    );
    expect(
      extractYouTubeId('https://www.youtube.com/embed/ppFshgFOgXU?rel=0')
    ).toBe('ppFshgFOgXU');
    expect(extractYouTubeId('https://youtube.com/shorts/XxWqn2QB-oM')).toBe(
      'XxWqn2QB-oM'
    );
    expect(
      extractYouTubeId('https://www.youtube.com/live/mn0agTT8lG8?feature=share')
    ).toBe('mn0agTT8lG8');
    expect(extractYouTubeId('https://www.youtube.com/v/ppFshgFOgXU')).toBe(
      'ppFshgFOgXU'
    );
  });

  it('returns null / false for invalid or non-YouTube inputs', () => {
    expect(extractYouTubeId('')).toBeNull();
    expect(extractYouTubeId('https://example.com/watch?v=XxWqn2QB-oM')).toBeNull();
    expect(extractYouTubeId('short-id')).toBeNull();
    expect(isValidYouTubeId('custom-123456')).toBe(false);
    expect(isValidYouTubeId(null)).toBe(false);
  });
});

describe('parseTimestampToSeconds & formatSecondsToTimestamp', () => {
  it('parses [MM:SS], (MM:SS), and HH:MM:SS timestamps', () => {
    expect(parseTimestampToSeconds('[01:15]')).toBe(75);
    expect(parseTimestampToSeconds('(08:45)')).toBe(525);
    expect(parseTimestampToSeconds('1:02:03')).toBe(3723);
    expect(parseTimestampToSeconds('00:00')).toBe(0);
  });

  it('handles invalid or negative inputs safely', () => {
    expect(parseTimestampToSeconds('')).toBe(0);
    expect(parseTimestampToSeconds('invalid')).toBe(0);
    expect(parseTimestampToSeconds('-01:10')).toBe(0);
  });

  it('formats seconds back to MM:SS or H:MM:SS', () => {
    expect(formatSecondsToTimestamp(0)).toBe('00:00');
    expect(formatSecondsToTimestamp(75)).toBe('01:15');
    expect(formatSecondsToTimestamp(3723)).toBe('1:02:03');
    expect(formatSecondsToTimestamp(-10)).toBe('00:00');
    expect(formatSecondsToTimestamp(Number.NaN)).toBe('00:00');
  });
});

describe('buildYouTubeEmbedUrl, buildYouTubeThumbnailUrl & isSafeHttpUrl', () => {
  it('builds embed and thumbnail URLs only for valid YouTube IDs', () => {
    expect(buildYouTubeEmbedUrl('XxWqn2QB-oM')).toBe(
      'https://www.youtube.com/embed/XxWqn2QB-oM?enablejsapi=1&rel=0&modestbranding=1'
    );
    expect(
      buildYouTubeEmbedUrl('XxWqn2QB-oM', { startSeconds: 95, autoplay: true })
    ).toBe(
      'https://www.youtube.com/embed/XxWqn2QB-oM?enablejsapi=1&rel=0&modestbranding=1&start=95&autoplay=1'
    );
    expect(buildYouTubeThumbnailUrl('XxWqn2QB-oM')).toBe(
      'https://i.ytimg.com/vi/XxWqn2QB-oM/hqdefault.jpg'
    );
    expect(buildYouTubeThumbnailCandidates('XxWqn2QB-oM', true)).toEqual([
      '/api/yt-thumb/XxWqn2QB-oM',
      'https://i.ytimg.com/vi/XxWqn2QB-oM/hqdefault.jpg',
    ]);
    expect(buildYouTubeThumbnailCandidates('XxWqn2QB-oM', false)).toEqual([
      'https://i.ytimg.com/vi/XxWqn2QB-oM/hqdefault.jpg',
    ]);

    expect(buildYouTubeEmbedUrl('custom-123456')).toBeNull();
    expect(buildYouTubeThumbnailUrl('custom-123456')).toBeNull();
    expect(buildYouTubeThumbnailCandidates('custom-123456', true)).toEqual([]);
  });

  it('validates http/https URLs and rejects unsafe protocols', () => {
    expect(isSafeHttpUrl('https://youtu.be/XxWqn2QB-oM')).toBe(true);
    expect(isSafeHttpUrl('http://localhost:5173')).toBe(true);
    expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpUrl('not-a-url')).toBe(false);
  });
});

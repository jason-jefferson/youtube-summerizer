export interface YouTubeMetadata {
  title?: string;
  channel?: string;
}

export async function fetchYouTubeMetadata(
  videoId: string
): Promise<YouTubeMetadata | null> {
  if (!videoId) return null;
  try {
    const res = await fetch(
      `https://noembed.com/embed?url=https://www.youtube.com/watch?v=${encodeURIComponent(
        videoId
      )}`
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      title?: unknown;
      author_name?: unknown;
    };
    return {
      title: typeof data.title === 'string' ? data.title : undefined,
      channel:
        typeof data.author_name === 'string' ? data.author_name : undefined,
    };
  } catch {
    return null;
  }
}

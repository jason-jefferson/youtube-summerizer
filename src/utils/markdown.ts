import type { VideoEntry } from '../types/video';

export function exportVideoToMarkdown(video: VideoEntry): string {
  const summariesMd = Object.entries(video.summaries || {})
    .map(([fmt, text]) => `## ${fmt}\n\n${text}`)
    .join('\n\n---\n\n');

  const checklistMd = (video.checklist || [])
    .map((c) => `- [${c.completed ? 'x' : ' '}] ${c.text}`)
    .join('\n');

  return `# ${video.title}
- **URL:** ${video.url}
- **Status:** ${video.status}
- **Tags:** ${(video.tags || []).join(', ')}

${summariesMd}

## Action Checklist
${checklistMd}

## Personal Notes
${video.notes || 'None'}

\`\`\`
${video.codeSnippet || ''}
\`\`\``;
}

export function buildChatSummaryPrompt(params: {
  url: string;
  title?: string;
  format: string;
  customFocus?: string;
}): string {
  const { url, title, format, customFocus } = params;
  return `Please summarize this YouTube video (${url || '[Insert URL]'})${
    title ? ` titled "${title}"` : ''
  } using the "${format}" format.\n${
    customFocus ? `Focus specifically on: ${customFocus}\n` : ''
  }Include clickable [MM:SS] timestamps for key sections and 4-5 concrete action items.`;
}

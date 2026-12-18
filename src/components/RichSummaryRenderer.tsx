import type { ReactNode } from 'react';
import { Play } from 'lucide-react';
import { parseTimestampToSeconds } from '../utils/youtube';

interface RichSummaryRendererProps {
  content: string;
  onTimestampClick: (seconds: number, label: string) => void;
  isDark: boolean;
}

type MarkdownBlock =
  | { type: 'code'; language: string; code: string }
  | { type: 'line'; text: string };

function parseMarkdownBlocks(content: string): MarkdownBlock[] {
  const rawLines = content.split('\n');
  const blocks: MarkdownBlock[] = [];
  let inCodeBlock = false;
  let codeLanguage = '';
  let codeLines: string[] = [];

  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();
    if (!inCodeBlock) {
      const fenceStart = trimmed.match(/^```(.*)$/);
      if (fenceStart) {
        inCodeBlock = true;
        codeLanguage = fenceStart[1].trim();
        codeLines = [];
        continue;
      }
      blocks.push({ type: 'line', text: trimmed });
    } else if (/^```\s*$/.test(trimmed)) {
      blocks.push({
        type: 'code',
        language: codeLanguage,
        code: codeLines.join('\n'),
      });
      inCodeBlock = false;
      codeLanguage = '';
      codeLines = [];
    } else {
      codeLines.push(rawLine);
    }
  }

  if (inCodeBlock) {
    blocks.push({
      type: 'code',
      language: codeLanguage,
      code: codeLines.join('\n'),
    });
  }

  return blocks;
}

export function RichSummaryRenderer({
  content,
  onTimestampClick,
  isDark,
}: RichSummaryRendererProps) {
  if (!content) return null;

  const renderInlineTokens = (text: string, lineKey: string): ReactNode[] => {
    const tokenRegex =
      /(\[?\(?\b(?:\d{1,2}:)?\d{1,2}:\d{2}\b\)?\]?|\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`)/g;
    const parts = text.split(tokenRegex);

    return parts.map((part, idx) => {
      if (!part) return null;

      if (/^\[?\(?(?:\d{1,2}:)?\d{1,2}:\d{2}\)?\]?$/.test(part)) {
        const cleanTs = part.replace(/[[\]()]/g, '');
        const seconds = parseTimestampToSeconds(cleanTs);
        return (
          <button
            type="button"
            key={`${lineKey}-ts-${idx}`}
            onClick={() => onTimestampClick(seconds, cleanTs)}
            title={`Jump video to ${cleanTs}`}
            className="inline-flex items-center gap-1 px-2 py-0.5 mx-0.5 text-xs font-mono font-semibold rounded-md bg-indigo-500/15 text-indigo-400 hover:bg-indigo-500 hover:text-white border border-indigo-500/30 transition-all duration-150 cursor-pointer shadow-sm group"
          >
            <Play className="w-2.5 h-2.5 fill-current group-hover:scale-110 transition-transform" />
            <span>{cleanTs}</span>
          </button>
        );
      }

      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return (
          <strong
            key={`${lineKey}-b-${idx}`}
            className={
              isDark
                ? 'font-semibold text-slate-100'
                : 'font-semibold text-slate-900'
            }
          >
            {renderInlineTokens(part.slice(2, -2), `${lineKey}-${idx}`)}
          </strong>
        );
      }

      if (
        part.startsWith('*') &&
        part.endsWith('*') &&
        !part.startsWith('**') &&
        part.length > 2
      ) {
        return (
          <em key={`${lineKey}-i-${idx}`} className="italic">
            {renderInlineTokens(part.slice(1, -1), `${lineKey}-${idx}`)}
          </em>
        );
      }

      if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
        return (
          <code
            key={`${lineKey}-c-${idx}`}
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

      return part;
    });
  };

  const blocks = parseMarkdownBlocks(content);

  return (
    <div className="space-y-2.5 leading-relaxed text-sm">
      {blocks.map((block, idx) => {
        if (block.type === 'code') {
          return (
            <div
              key={`code-${idx}`}
              className={`my-2 rounded-xl overflow-hidden border ${
                isDark
                  ? 'bg-slate-950 border-slate-800'
                  : 'bg-slate-900 border-slate-700'
              }`}
            >
              {block.language && (
                <div className="px-3 py-1 text-[11px] font-mono uppercase tracking-wider text-slate-400 bg-slate-900/90 border-b border-slate-800">
                  {block.language}
                </div>
              )}
              <pre className="p-3.5 text-xs font-mono text-amber-300 overflow-x-auto leading-relaxed">
                <code>{block.code}</code>
              </pre>
            </div>
          );
        }

        const line = block.text;
        if (!line) return <div key={`sp-${idx}`} className="h-1" />;

        if (line.startsWith('### ')) {
          return (
            <h3
              key={`h3-${idx}`}
              className={`text-base font-bold pt-2 pb-1 flex items-center gap-2 border-b ${
                isDark
                  ? 'text-slate-100 border-slate-800'
                  : 'text-slate-800 border-slate-200'
              }`}
            >
              {renderInlineTokens(line.slice(4), `h3-${idx}`)}
            </h3>
          );
        }

        if (line.startsWith('## ')) {
          return (
            <h2
              key={`h2-${idx}`}
              className={`text-lg font-bold pt-3 pb-1 ${
                isDark ? 'text-white' : 'text-slate-900'
              }`}
            >
              {renderInlineTokens(line.slice(3), `h2-${idx}`)}
            </h2>
          );
        }

        if (line.startsWith('* ') || line.startsWith('- ')) {
          return (
            <div key={`ul-${idx}`} className="flex items-start gap-2.5 pl-1">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2 shrink-0" />
              <div className={isDark ? 'text-slate-300' : 'text-slate-700'}>
                {renderInlineTokens(line.slice(2), `ul-${idx}`)}
              </div>
            </div>
          );
        }

        if (/^\d+\.\s/.test(line)) {
          const numMatch = line.match(/^(\d+)\.\s(.*)/);
          if (numMatch) {
            return (
              <div key={`ol-${idx}`} className="flex items-start gap-2.5 pl-1">
                <span className="text-xs font-mono font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 rounded px-1.5 py-0.5 mt-0.5 shrink-0">
                  {numMatch[1]}
                </span>
                <div className={isDark ? 'text-slate-300' : 'text-slate-700'}>
                  {renderInlineTokens(numMatch[2], `ol-${idx}`)}
                </div>
              </div>
            );
          }
        }

        return (
          <p
            key={`p-${idx}`}
            className={isDark ? 'text-slate-300' : 'text-slate-700'}
          >
            {renderInlineTokens(line, `p-${idx}`)}
          </p>
        );
      })}
    </div>
  );
}

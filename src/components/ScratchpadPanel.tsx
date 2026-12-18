import { Code, Copy, FileText } from 'lucide-react';
import { RichSummaryRenderer } from './RichSummaryRenderer';

interface ScratchpadPanelProps {
  notes: string;
  codeSnippet: string;
  isDark: boolean;
  onChangeNotes: (notes: string) => void;
  onChangeCodeSnippet: (snippet: string) => void;
  onCopySnippet: () => void;
  onTimestampClick: (seconds: number, label: string) => void;
}

export function ScratchpadPanel({
  notes,
  codeSnippet,
  isDark,
  onChangeNotes,
  onChangeCodeSnippet,
  onCopySnippet,
  onTimestampClick,
}: ScratchpadPanelProps) {
  return (
    <div className="p-5 sm:p-6 space-y-5">
      {/* Personal Notes with Timestamp Support */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
            <FileText className="w-4 h-4" />
            Personal Notes (Supports [MM:SS] Timestamps)
          </label>
        </div>
        <textarea
          rows={4}
          value={notes}
          onChange={(e) => onChangeNotes(e.target.value)}
          placeholder="Jot down your thoughts, architecture ideas, or timestamps like [04:30]..."
          className={`w-full p-3.5 text-sm rounded-xl border outline-none leading-relaxed ${
            isDark
              ? 'bg-slate-950 border-slate-800 text-slate-200 focus:border-indigo-500'
              : 'bg-slate-50 border-slate-300 text-slate-800 focus:border-indigo-500'
          }`}
        />
        {notes && (
          <div
            className={`mt-2 p-3 rounded-xl border ${
              isDark
                ? 'bg-slate-950/50 border-slate-800/80'
                : 'bg-slate-100 border-slate-200'
            }`}
          >
            <div
              className={`text-[11px] font-semibold mb-1 ${
                isDark ? 'text-slate-400' : 'text-slate-600'
              }`}
            >
              Interactive Preview (Click any timestamp to jump video):
            </div>
            <RichSummaryRenderer
              content={notes}
              onTimestampClick={onTimestampClick}
              isDark={isDark}
            />
          </div>
        )}
      </div>

      {/* Code / CLI / System Prompt Scratchpad */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label
            className={`text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${
              isDark ? 'text-amber-400' : 'text-amber-700'
            }`}
          >
            <Code className="w-4 h-4" />
            CLI Commands, Code & System Prompt Scratchpad
          </label>
          <button
            type="button"
            onClick={onCopySnippet}
            className="text-xs text-indigo-400 hover:underline flex items-center gap-1"
          >
            <Copy className="w-3 h-3" /> Copy Snippet
          </button>
        </div>
        <textarea
          rows={8}
          value={codeSnippet}
          onChange={(e) => onChangeCodeSnippet(e.target.value)}
          placeholder="# Paste terminal commands, Unity CLI flags, or Claude system prompts here..."
          className="w-full p-4 text-xs font-mono rounded-xl border bg-slate-950 border-slate-800 text-amber-300 outline-none focus:border-indigo-500 leading-relaxed"
        />
      </div>
    </div>
  );
}

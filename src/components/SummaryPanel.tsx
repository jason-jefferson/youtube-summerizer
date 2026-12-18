import { useState } from 'react';
import {
  Check,
  CheckSquare,
  Edit3,
  Eye,
  ListChecks,
  Plus,
  Save,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import { SUMMARY_FORMATS } from '../data/summaryFormats';
import type { VideoEntry } from '../types/video';
import { RichSummaryRenderer } from './RichSummaryRenderer';

interface SummaryPanelProps {
  video: VideoEntry;
  activeFormat: string;
  isDark: boolean;
  onSelectFormat: (format: string) => void;
  onGenerateNewFormat: () => void;
  onSaveSummaryEdit: (format: string, content: string) => void;
  onDeleteSummaryFormat: (format: string) => void;
  onTimestampClick: (seconds: number, label: string) => void;
  onToggleChecklistItem: (itemId: string) => void;
  onOpenChecklistTab: () => void;
}

interface SummaryContentEditorProps {
  initialContent: string;
  formatName: string;
  canDelete: boolean;
  isDark: boolean;
  onSave: (content: string) => void;
  onDelete: () => void;
  onTimestampClick: (seconds: number, label: string) => void;
}

function SummaryContentEditor({
  initialContent,
  formatName,
  canDelete,
  isDark,
  onSave,
  onDelete,
  onTimestampClick,
}: SummaryContentEditorProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editorMode, setEditorMode] = useState<'write' | 'preview'>('write');
  const [draftText, setDraftText] = useState(initialContent);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const handleStartEdit = () => {
    setDraftText(initialContent);
    setEditorMode('write');
    setConfirmingDelete(false);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setDraftText(initialContent);
    setIsEditing(false);
  };

  const handleSave = () => {
    if (!draftText.trim()) return;
    onSave(draftText.trim());
    setIsEditing(false);
  };

  return (
    <div className="space-y-4">
      {/* Toolbar for inline edit & format tab deletion */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className={`text-xs font-medium ${
            isDark ? 'text-slate-400' : 'text-slate-500'
          }`}
        >
          {isEditing ? `Editing "${formatName}"` : `Viewing "${formatName}"`}
        </span>

        {isEditing ? (
          <div className="flex flex-wrap items-center gap-2">
            <div
              className={`flex items-center p-0.5 rounded-lg border text-xs ${
                isDark
                  ? 'bg-slate-950 border-slate-800'
                  : 'bg-slate-100 border-slate-200'
              }`}
            >
              <button
                type="button"
                onClick={() => setEditorMode('write')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  editorMode === 'write'
                    ? 'bg-indigo-600 text-white'
                    : isDark
                    ? 'text-slate-400 hover:text-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Write
              </button>
              <button
                type="button"
                onClick={() => setEditorMode('preview')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition-colors ${
                  editorMode === 'preview'
                    ? 'bg-indigo-600 text-white'
                    : isDark
                    ? 'text-slate-400 hover:text-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Eye className="w-3 h-3" />
                Preview
              </button>
            </div>

            <button
              type="button"
              onClick={handleCancelEdit}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border ${
                isDark
                  ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                  : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <X className="w-3.5 h-3.5" />
              Cancel
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={!draftText.trim()}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white"
            >
              <Save className="w-3.5 h-3.5" />
              Save
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            {confirmingDelete ? (
              <div
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs ${
                  isDark
                    ? 'bg-rose-950/30 border-rose-500/30 text-rose-300'
                    : 'bg-rose-50 border-rose-200 text-rose-700'
                }`}
              >
                <span>Delete tab?</span>
                <button
                  type="button"
                  onClick={() => {
                    onDelete();
                    setConfirmingDelete(false);
                  }}
                  className="px-2 py-0.5 rounded bg-rose-600 hover:bg-rose-500 text-white font-semibold"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(false)}
                  className={`px-2 py-0.5 rounded font-medium ${
                    isDark
                      ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  Cancel
                </button>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleStartEdit}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                    isDark
                      ? 'bg-slate-950 border-slate-800 text-slate-300 hover:border-indigo-500/50 hover:text-indigo-300'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-indigo-400 hover:text-indigo-600'
                  }`}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                {canDelete && (
                  <button
                    type="button"
                    onClick={() => setConfirmingDelete(true)}
                    title={`Delete "${formatName}" summary tab`}
                    aria-label={`Delete "${formatName}" summary tab`}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                      isDark
                        ? 'bg-slate-950 border-slate-800 text-slate-400 hover:border-rose-500/40 hover:text-rose-400'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-rose-300 hover:text-rose-600'
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Editor or Rendered View */}
      <div className="min-h-[340px]">
        {isEditing ? (
          editorMode === 'write' ? (
            <div className="space-y-2">
              <textarea
                rows={14}
                value={draftText}
                onChange={(e) => setDraftText(e.target.value)}
                placeholder="Write Markdown with ### Headings and clickable [MM:SS] timestamps..."
                className={`w-full p-3.5 text-sm font-mono rounded-xl border outline-none leading-relaxed ${
                  isDark
                    ? 'bg-slate-950 border-slate-800 text-slate-200 focus:border-indigo-500'
                    : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-indigo-500'
                }`}
              />
              <p
                className={`text-[11px] flex items-center gap-1.5 ${
                  isDark ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                Supports Markdown headings, lists, **bold**, *italic*, code blocks, and clickable [MM:SS] timestamps.
              </p>
            </div>
          ) : (
            <div
              className={`p-4 rounded-xl border min-h-[300px] ${
                isDark
                  ? 'bg-slate-950/60 border-slate-800'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <RichSummaryRenderer
                content={draftText || 'Nothing to preview yet.'}
                onTimestampClick={onTimestampClick}
                isDark={isDark}
              />
            </div>
          )
        ) : (
          <RichSummaryRenderer
            content={
              initialContent || 'No summary available for this format yet.'
            }
            onTimestampClick={onTimestampClick}
            isDark={isDark}
          />
        )}
      </div>
    </div>
  );
}

export function SummaryPanel({
  video,
  activeFormat,
  isDark,
  onSelectFormat,
  onGenerateNewFormat,
  onSaveSummaryEdit,
  onDeleteSummaryFormat,
  onTimestampClick,
  onToggleChecklistItem,
  onOpenChecklistTab,
}: SummaryPanelProps) {
  const formatKeys = Object.keys(video.summaries || {});
  const hasActiveSummary = formatKeys.includes(activeFormat);
  const currentContent = hasActiveSummary
    ? video.summaries[activeFormat]
    : '';

  return (
    <div className="p-5 sm:p-6">
      {/* Format Sub-Tabs Bar */}
      <div
        className={`flex flex-wrap items-center gap-2 pb-4 mb-4 border-b ${
          isDark ? 'border-slate-800/70' : 'border-slate-200'
        }`}
      >
        {formatKeys.map((fmtKey) => {
          const fmtObj =
            SUMMARY_FORMATS.find((f) => f.id === fmtKey) || SUMMARY_FORMATS[0];
          const IconComp = fmtObj.icon;
          const isActive = activeFormat === fmtKey;

          return (
            <button
              type="button"
              key={fmtKey}
              onClick={() => onSelectFormat(fmtKey)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                isActive
                  ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/20'
                  : isDark
                  ? 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                  : 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              <IconComp className="w-3.5 h-3.5" />
              <span>{fmtKey}</span>
            </button>
          );
        })}

        {/* + Generate New Summary Format Button */}
        <button
          type="button"
          onClick={onGenerateNewFormat}
          className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border border-dashed border-indigo-500/40 text-indigo-400 hover:bg-indigo-500/10 transition-all"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Generate New Format</span>
        </button>
      </div>

      {/* Rendered Summary Content / Inline Editor */}
      {hasActiveSummary ? (
        <SummaryContentEditor
          key={`${video.id}:${activeFormat}`}
          initialContent={currentContent}
          formatName={activeFormat}
          canDelete={formatKeys.length > 0}
          isDark={isDark}
          onSave={(updatedContent) =>
            onSaveSummaryEdit(activeFormat, updatedContent)
          }
          onDelete={() => onDeleteSummaryFormat(activeFormat)}
          onTimestampClick={onTimestampClick}
        />
      ) : (
        <div
          className={`min-h-[240px] flex flex-col items-center justify-center rounded-xl border border-dashed p-8 text-center ${
            isDark
              ? 'border-slate-800 text-slate-400'
              : 'border-slate-300 text-slate-500'
          }`}
        >
          <p className="text-sm mb-3">
            No summary formats saved for this video yet.
          </p>
          <button
            type="button"
            onClick={onGenerateNewFormat}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white"
          >
            <Plus className="w-4 h-4" />
            <span>Add Summary Format</span>
          </button>
        </div>
      )}

      {/* Bottom Quick Checklist Preview Box inside Summary Tab */}
      {(video.checklist || []).length > 0 && (
        <div
          className={`mt-8 p-4 rounded-xl border ${
            isDark
              ? 'bg-slate-950/60 border-slate-800/90'
              : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
              <ListChecks className="w-4 h-4" />
              Quick Action Items from this Video
            </h4>
            <button
              type="button"
              onClick={onOpenChecklistTab}
              className="text-xs text-indigo-400 hover:underline"
            >
              Manage Checklist →
            </button>
          </div>
          <div className="space-y-2">
            {(video.checklist || []).slice(0, 3).map((item) => (
              <button
                type="button"
                key={item.id}
                onClick={() => onToggleChecklistItem(item.id)}
                className="w-full flex items-start gap-2.5 text-xs text-left cursor-pointer group"
              >
                {item.completed ? (
                  <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <Square className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 shrink-0 mt-0.5" />
                )}
                <span
                  className={
                    item.completed
                      ? 'line-through text-slate-500'
                      : isDark
                      ? 'text-slate-300'
                      : 'text-slate-700'
                  }
                >
                  {item.text}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

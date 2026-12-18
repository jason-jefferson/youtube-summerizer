import { useEffect } from 'react';
import { AlertCircle } from 'lucide-react';

interface DeleteConfirmModalProps {
  isDark: boolean;
  videoTitle?: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteConfirmModal({
  isDark,
  videoTitle,
  onCancel,
  onConfirm,
}: DeleteConfirmModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onCancel]);

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onCancel();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
        className={`w-full max-w-sm rounded-2xl border p-6 shadow-2xl space-y-4 ${
          isDark
            ? 'bg-slate-900 border-slate-800 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div className="flex items-center gap-3 text-rose-400">
          <AlertCircle className="w-6 h-6 shrink-0" />
          <h3 id="delete-modal-title" className="text-base font-bold">
            Remove Video from Library?
          </h3>
        </div>
        <p
          className={`text-xs leading-relaxed ${
            isDark ? 'text-slate-400' : 'text-slate-600'
          }`}
        >
          {videoTitle ? (
            <>
              This will remove <strong>{videoTitle}</strong> along with its
              multi-format summaries, checklist progress, and scratchpad notes.
            </>
          ) : (
            'This will remove the video, its multi-format summaries, checklist progress, and scratchpad notes.'
          )}
        </p>
        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className={`px-4 py-2 rounded-xl text-xs font-semibold ${
              isDark
                ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-300'
            }`}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white"
          >
            Delete Video
          </button>
        </div>
      </div>
    </div>
  );
}

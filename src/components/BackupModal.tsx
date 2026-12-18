import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Download,
  FileUp,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import type { VideoEntry } from '../types/video';
import { parseVideosJson } from '../utils/validation';

interface BackupModalProps {
  isDark: boolean;
  onClose: () => void;
  onExportJson: () => void;
  onImportVideos: (
    videos: VideoEntry[],
    warnings: string[]
  ) => Promise<void> | void;
  onResetToSeed: () => Promise<void> | void;
}

export function BackupModal({
  isDark,
  onClose,
  onExportJson,
  onImportVideos,
  onResetToSeed,
}: BackupModalProps) {
  const [importJsonText, setImportJsonText] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [fileStatus, setFileStatus] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleFileSelected = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const content = await file.text();
      setImportJsonText(content);
      const preview = parseVideosJson(content);
      if (preview.ok) {
        setImportError(null);
        setFileStatus(
          `Loaded "${file.name}" (${preview.videos.length} video${
            preview.videos.length === 1 ? '' : 's'
          } validated).`
        );
      } else {
        setFileStatus(null);
        setImportError(`${file.name}: ${preview.error}`);
      }
    } catch {
      setFileStatus(null);
      setImportError(`Could not read "${file.name}".`);
    } finally {
      e.target.value = '';
    }
  };

  const handleImportSubmit = async () => {
    setImportError(null);
    const result = parseVideosJson(importJsonText);
    if (!result.ok) {
      setImportError(result.error);
      return;
    }
    await onImportVideos(result.videos, result.warnings);
    setImportJsonText('');
    setFileStatus(null);
    onClose();
  };

  const handleConfirmReset = async () => {
    await onResetToSeed();
    setConfirmReset(false);
    onClose();
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="backup-modal-title"
        className={`w-full max-w-lg rounded-2xl border p-6 shadow-2xl space-y-4 my-8 ${
          isDark
            ? 'bg-slate-900 border-slate-800 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div className="flex items-center justify-between">
          <h3
            id="backup-modal-title"
            className="text-base font-bold flex items-center gap-2"
          >
            <Database className="w-4 h-4 text-indigo-400" />
            Library Data Backup & JSON Sync
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close backup modal"
            className={
              isDark
                ? 'text-slate-400 hover:text-white'
                : 'text-slate-500 hover:text-slate-900'
            }
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p
          className={`text-xs leading-relaxed ${
            isDark ? 'text-slate-400' : 'text-slate-600'
          }`}
        >
          Your library auto-saves in browser storage. Export a portable{' '}
          <code>.json</code> backup anytime, or restore/import from a file.
        </p>

        <button
          type="button"
          onClick={onExportJson}
          className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-md"
        >
          <Download className="w-4 h-4" />
          Download Full Library Backup (.JSON)
        </button>

        <div
          className={`pt-4 border-t space-y-3 ${
            isDark ? 'border-slate-800' : 'border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <label className="block text-xs font-semibold">
              Restore / Import Library from JSON
            </label>
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={(e) => void handleFileSelected(e)}
                className="hidden"
                aria-label="Choose JSON backup file"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  isDark
                    ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                    : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <FileUp className="w-3.5 h-3.5" />
                Choose .JSON File
              </button>
            </div>
          </div>

          <textarea
            rows={4}
            value={importJsonText}
            onChange={(e) => {
              setImportJsonText(e.target.value);
              setImportError(null);
              setFileStatus(null);
            }}
            placeholder="Paste exported JSON array here or choose a .json file above..."
            className={`w-full p-3 text-xs font-mono rounded-xl border outline-none ${
              isDark
                ? 'bg-slate-950 border-slate-800 text-slate-200 focus:border-indigo-500'
                : 'bg-slate-50 border-slate-300 text-slate-800 focus:border-indigo-500'
            }`}
          />

          {fileStatus && (
            <div
              className={`p-2.5 rounded-xl border text-xs flex items-center gap-2 ${
                isDark
                  ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-300'
                  : 'bg-emerald-50 border-emerald-300 text-emerald-800'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{fileStatus}</span>
            </div>
          )}

          {importError && (
            <div
              role="alert"
              className={`p-2.5 rounded-xl border text-xs flex items-start gap-2 ${
                isDark
                  ? 'bg-rose-950/40 border-rose-500/40 text-rose-200'
                  : 'bg-rose-50 border-rose-300 text-rose-800'
              }`}
            >
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{importError}</span>
            </div>
          )}

          <button
            type="button"
            onClick={() => void handleImportSubmit()}
            disabled={!importJsonText.trim()}
            className={`w-full py-2 px-4 rounded-xl disabled:opacity-40 text-xs font-semibold flex items-center justify-center gap-2 ${
              isDark
                ? 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                : 'bg-slate-200 hover:bg-slate-300 text-slate-800'
            }`}
          >
            <Upload className="w-4 h-4" />
            Import JSON Library
          </button>
        </div>

        {/* Reset to Seed Library */}
        <div
          className={`pt-4 border-t ${
            isDark ? 'border-slate-800' : 'border-slate-200'
          }`}
        >
          {confirmReset ? (
            <div
              className={`p-3 rounded-xl border text-xs space-y-2 ${
                isDark
                  ? 'bg-rose-950/30 border-rose-500/30 text-rose-200'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              <p className="font-medium">
                Restore the 3 default seed videos? This replaces your current
                local library.
              </p>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className={`px-3 py-1 rounded-lg font-semibold ${
                    isDark
                      ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => void handleConfirmReset()}
                  className="px-3 py-1 rounded-lg font-semibold bg-rose-600 hover:bg-rose-500 text-white"
                >
                  Confirm Reset
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className={`w-full py-2 px-4 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-colors ${
                isDark
                  ? 'border-slate-800 text-slate-400 hover:border-rose-500/40 hover:text-rose-300'
                  : 'border-slate-200 text-slate-600 hover:border-rose-300 hover:text-rose-700'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset to Default Seed Videos
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

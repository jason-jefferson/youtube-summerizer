import { useEffect, useState, type FormEvent } from 'react';
import {
  Eye,
  EyeOff,
  RotateCcw,
  Settings,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  DEFAULT_GEMINI_MODEL,
  resolveGeminiConfig,
} from '../services/gemini';
import type { GeminiSettings } from '../types/video';

interface SettingsModalProps {
  isDark: boolean;
  settings: GeminiSettings;
  onClose: () => void;
  onSave: (nextSettings: GeminiSettings) => void;
  onReset: () => void;
}

export function SettingsModal({
  isDark,
  settings,
  onClose,
  onSave,
  onReset,
}: SettingsModalProps) {
  const [apiKeyOverride, setApiKeyOverride] = useState(
    settings.apiKeyOverride
  );
  const [modelOverride, setModelOverride] = useState(settings.modelOverride);
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const resolved = resolveGeminiConfig({ apiKeyOverride, modelOverride });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave({
      apiKeyOverride: apiKeyOverride.trim(),
      modelOverride: modelOverride.trim(),
    });
    onClose();
  };

  const handleReset = () => {
    setApiKeyOverride('');
    setModelOverride('');
    onReset();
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
        aria-labelledby="settings-modal-title"
        className={`w-full max-w-lg rounded-2xl border p-6 shadow-2xl space-y-4 my-8 ${
          isDark
            ? 'bg-slate-900 border-slate-800 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div className="flex items-center justify-between">
          <h3
            id="settings-modal-title"
            className="text-base font-bold flex items-center gap-2"
          >
            <Settings className="w-4 h-4 text-indigo-400" />
            Gemini AI Settings
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings modal"
            className={
              isDark
                ? 'text-slate-400 hover:text-white'
                : 'text-slate-500 hover:text-slate-900'
            }
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Resolved Status Summary */}
        <div
          className={`p-3 rounded-xl border text-xs space-y-1 ${
            isDark
              ? 'bg-slate-950/70 border-slate-800 text-slate-300'
              : 'bg-slate-50 border-slate-200 text-slate-700'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="font-medium">Active API Key Source:</span>
            <span
              className={`font-semibold ${
                resolved.keySource === 'none'
                  ? 'text-amber-400'
                  : 'text-emerald-400'
              }`}
            >
              {resolved.keySource === 'settings'
                ? 'In-app browser override'
                : resolved.keySource === 'env'
                ? '.env.local (VITE_GEMINI_API_KEY)'
                : 'Not configured'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-medium">Active Model:</span>
            <span className="font-mono text-indigo-400">
              {resolved.model} ({resolved.modelSource})
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1">
              Gemini API Key Override (Optional)
            </label>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKeyOverride}
                onChange={(e) => setApiKeyOverride(e.target.value)}
                placeholder="Leave blank to use VITE_GEMINI_API_KEY from .env.local"
                autoComplete="off"
                className={`w-full pl-3.5 pr-10 py-2 text-sm font-mono rounded-xl border outline-none ${
                  isDark
                    ? 'bg-slate-950 border-slate-800 text-slate-100 focus:border-indigo-500'
                    : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-indigo-500'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                aria-label={showKey ? 'Hide API key' : 'Show API key'}
                className={`absolute right-2.5 top-1/2 -translate-y-1/2 p-1 ${
                  isDark
                    ? 'text-slate-400 hover:text-slate-200'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {showKey ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              Gemini Model Override (Optional)
            </label>
            <input
              type="text"
              value={modelOverride}
              onChange={(e) => setModelOverride(e.target.value)}
              placeholder={DEFAULT_GEMINI_MODEL}
              className={`w-full px-3.5 py-2 text-sm font-mono rounded-xl border outline-none ${
                isDark
                  ? 'bg-slate-950 border-slate-800 text-slate-100 focus:border-indigo-500'
                  : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-indigo-500'
              }`}
            />
          </div>

          <div
            className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 ${
              isDark
                ? 'bg-amber-950/20 border-amber-500/25 text-amber-200/90'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}
          >
            <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <span>
              Overrides are saved in this browser&apos;s{' '}
              <code>localStorage</code> for local development. Before hosting
              publicly on Cloud Run, route Gemini calls through a server-side{' '}
              <code>/api/summarize</code> proxy so keys stay out of browser
              code.
            </span>
          </div>

          <div
            className={`flex flex-wrap items-center justify-between gap-2 pt-3 border-t ${
              isDark ? 'border-slate-800' : 'border-slate-200'
            }`}
          >
            <button
              type="button"
              onClick={handleReset}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border ${
                isDark
                  ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                  : 'border-slate-300 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Overrides
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className={`px-4 py-2 rounded-xl text-xs font-semibold ${
                  isDark
                    ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-300'
                }`}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white"
              >
                Save Settings
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

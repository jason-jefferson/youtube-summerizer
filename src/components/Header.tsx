import {
  Cloud,
  Columns,
  Database,
  HardDrive,
  LayoutGrid,
  Moon,
  Search,
  Settings,
  Sparkles,
  Sun,
  Video,
  X,
} from 'lucide-react';
import type { SyncMode, ViewMode } from '../types/video';

interface HeaderProps {
  isDark: boolean;
  onToggleTheme: () => void;
  viewMode: ViewMode;
  onChangeViewMode: (mode: ViewMode) => void;
  searchQuery: string;
  onChangeSearchQuery: (query: string) => void;
  videosCount: number;
  doneActionsCount: number;
  totalActionsCount: number;
  syncMode: SyncMode;
  hasGeminiKey: boolean;
  onOpenGenerator: () => void;
  onOpenBackup: () => void;
  onOpenSettings: () => void;
}

export function Header({
  isDark,
  onToggleTheme,
  viewMode,
  onChangeViewMode,
  searchQuery,
  onChangeSearchQuery,
  videosCount,
  doneActionsCount,
  totalActionsCount,
  syncMode,
  hasGeminiKey,
  onOpenGenerator,
  onOpenBackup,
  onOpenSettings,
}: HeaderProps) {
  return (
    <header
      className={`sticky top-0 z-30 backdrop-blur-md border-b transition-colors ${
        isDark
          ? 'bg-slate-900/85 border-slate-800/80'
          : 'bg-white/85 border-slate-200'
      }`}
    >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* Brand Logo & Stats */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-indigo-500/25">
            <Video className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-base sm:text-lg font-bold tracking-tight">
                YouTube AI Knowledge Hub
              </h1>
              <span className="hidden md:inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                {videosCount} Videos • {doneActionsCount}/{totalActionsCount}{' '}
                Actions Done
              </span>
              <span
                className={`hidden sm:inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full border ${
                  syncMode === 'cloud'
                    ? isDark
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-300'
                    : isDark
                    ? 'bg-slate-800 text-slate-300 border-slate-700'
                    : 'bg-slate-100 text-slate-600 border-slate-300'
                }`}
                title={
                  syncMode === 'cloud'
                    ? 'Synced with Firebase Cloud Firestore & localStorage'
                    : 'Auto-saved in browser localStorage'
                }
              >
                {syncMode === 'cloud' ? (
                  <>
                    <Cloud className="w-3 h-3" />
                    <span>Cloud Synced</span>
                  </>
                ) : (
                  <>
                    <HardDrive className="w-3 h-3" />
                    <span>Local Saved</span>
                  </>
                )}
              </span>
            </div>
            <p
              className={`text-xs ${
                isDark ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              Interactive Timestamped Summaries, Action Checklists & Scratchpad
            </p>
          </div>
        </div>

        {/* Global Search Input */}
        <div className="flex-1 max-w-md mx-2 hidden lg:block">
          <div className="relative">
            <Search
              className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${
                isDark ? 'text-slate-400' : 'text-slate-500'
              }`}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onChangeSearchQuery(e.target.value)}
              placeholder="Search titles, [timestamps], takeaways, checklists, or notes..."
              className={`w-full pl-10 pr-8 py-2 text-sm rounded-xl border outline-none transition-all ${
                isDark
                  ? 'bg-slate-950/80 border-slate-800 text-slate-100 placeholder-slate-500 focus:border-indigo-500'
                  : 'bg-slate-100 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-indigo-500 focus:bg-white'
              }`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onChangeSearchQuery('')}
                aria-label="Clear search"
                className={`absolute right-2.5 top-1/2 -translate-y-1/2 ${
                  isDark
                    ? 'text-slate-400 hover:text-slate-200'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Right Action Controls */}
        <div className="flex items-center gap-2">
          {/* View Switcher: Grid Library vs Split-Screen Theater */}
          <div
            className={`flex items-center p-1 rounded-xl border ${
              isDark
                ? 'bg-slate-950 border-slate-800'
                : 'bg-slate-100 border-slate-200'
            }`}
          >
            <button
              type="button"
              onClick={() => onChangeViewMode('grid')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                viewMode === 'grid'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : isDark
                  ? 'text-slate-400 hover:text-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Grid Library</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeViewMode('theater')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                viewMode === 'theater'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : isDark
                  ? 'text-slate-400 hover:text-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Columns className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Theater Split-View</span>
            </button>
          </div>

          {/* Request AI Summary Button */}
          <button
            type="button"
            onClick={onOpenGenerator}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-md shadow-indigo-600/20 transition-all"
          >
            <Sparkles className="w-4 h-4" />
            <span>Request AI Summary</span>
          </button>

          {/* Gemini Settings Button */}
          <button
            type="button"
            onClick={onOpenSettings}
            title="Gemini API & Model Settings"
            aria-label="Gemini API & Model Settings"
            className={`relative p-2 rounded-xl border transition-colors ${
              isDark
                ? 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Settings className="w-4 h-4" />
            {!hasGeminiKey && (
              <span
                title="No Gemini API key configured"
                className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-400"
              />
            )}
          </button>

          {/* Backup / JSON Import-Export Button */}
          <button
            type="button"
            onClick={onOpenBackup}
            title="Backup / Export & Import JSON"
            aria-label="Backup / Export & Import JSON"
            className={`p-2 rounded-xl border transition-colors ${
              isDark
                ? 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Database className="w-4 h-4" />
          </button>

          {/* Light / Dark Theme Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className={`p-2 rounded-xl border transition-colors ${
              isDark
                ? 'bg-slate-900 border-slate-800 text-amber-400 hover:bg-slate-800'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="px-4 pb-3 lg:hidden">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onChangeSearchQuery(e.target.value)}
            placeholder="Search titles, [timestamps], summaries, checklists..."
            className={`w-full pl-10 pr-8 py-2 text-sm rounded-xl border outline-none ${
              isDark
                ? 'bg-slate-950 border-slate-800 text-slate-100'
                : 'bg-slate-100 border-slate-300 text-slate-900'
            }`}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onChangeSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

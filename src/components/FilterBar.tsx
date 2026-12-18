import { Star, Tag } from 'lucide-react';
import { SUMMARY_FORMATS, WATCH_STATUSES } from '../data/summaryFormats';
import type { WatchStatus } from '../types/video';

interface FilterBarProps {
  isDark: boolean;
  statusFilter: 'All' | WatchStatus;
  onChangeStatusFilter: (status: 'All' | WatchStatus) => void;
  favoritesOnly: boolean;
  onToggleFavoritesOnly: () => void;
  selectedFormatFilter: string;
  onChangeFormatFilter: (format: string) => void;
  allTags: string[];
  selectedTag: string;
  onChangeSelectedTag: (tag: string) => void;
}

export function FilterBar({
  isDark,
  statusFilter,
  onChangeStatusFilter,
  favoritesOnly,
  onToggleFavoritesOnly,
  selectedFormatFilter,
  onChangeFormatFilter,
  allTags,
  selectedTag,
  onChangeSelectedTag,
}: FilterBarProps) {
  const statusOptions: Array<'All' | WatchStatus> = [
    'All',
    ...WATCH_STATUSES,
  ];

  return (
    <div
      className={`border-b ${
        isDark
          ? 'bg-slate-900/40 border-slate-800/70'
          : 'bg-white/60 border-slate-200/80'
      }`}
    >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Status & Favorite Filters */}
        <div className="flex flex-wrap items-center gap-1.5">
          {statusOptions.map((st) => (
            <button
              type="button"
              key={st}
              onClick={() => onChangeStatusFilter(st)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                statusFilter === st
                  ? 'bg-indigo-600 text-white'
                  : isDark
                  ? 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200'
              }`}
            >
              {st}
            </button>
          ))}

          <button
            type="button"
            onClick={onToggleFavoritesOnly}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
              favoritesOnly
                ? isDark
                  ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                  : 'bg-amber-50 text-amber-700 border-amber-300'
                : isDark
                ? 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                : 'bg-slate-100 text-slate-600 border-slate-200 hover:text-slate-900'
            }`}
          >
            <Star
              className={`w-3.5 h-3.5 ${favoritesOnly ? 'fill-amber-400' : ''}`}
            />
            <span>Favorites</span>
          </button>

          {/* Summary Format Dropdown Filter */}
          <select
            value={selectedFormatFilter}
            onChange={(e) => onChangeFormatFilter(e.target.value)}
            aria-label="Filter by summary format"
            className={`px-2.5 py-1 rounded-lg text-xs font-medium border outline-none ${
              isDark
                ? 'bg-slate-900 border-slate-800 text-slate-300'
                : 'bg-slate-100 border-slate-200 text-slate-700'
            }`}
          >
            <option value="All">All Summary Formats</option>
            {SUMMARY_FORMATS.map((f) => (
              <option key={f.id} value={f.id}>
                Has: {f.label}
              </option>
            ))}
          </select>
        </div>

        {/* Tag Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <Tag className="w-3.5 h-3.5 text-indigo-400 shrink-0 mr-1" />
          {allTags.map((tag) => (
            <button
              type="button"
              key={tag}
              onClick={() => onChangeSelectedTag(tag)}
              className={`px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                selectedTag === tag
                  ? 'bg-violet-600 text-white shadow-sm'
                  : isDark
                  ? 'bg-slate-900/90 text-slate-400 hover:text-slate-200 border border-slate-800'
                  : 'bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200'
              }`}
            >
              {tag === 'All' ? 'All Topics' : `#${tag}`}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

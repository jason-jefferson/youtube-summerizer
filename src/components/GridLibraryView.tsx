import { useState, type MouseEvent } from 'react';
import {
  ChevronRight,
  ListChecks,
  Play,
  Plus,
  Search,
  Star,
  Video,
} from 'lucide-react';
import { getStatusBadgeStyle, SUMMARY_FORMATS } from '../data/summaryFormats';
import type { VideoEntry } from '../types/video';
import { buildYouTubeThumbnailCandidates } from '../utils/youtube';

interface GridLibraryViewProps {
  isDark: boolean;
  videos: VideoEntry[];
  onResetFilters: () => void;
  onOpenGeneratorFresh: () => void;
  onOpenVideo: (videoId: string, format?: string) => void;
  onToggleFavorite: (video: VideoEntry, e: MouseEvent) => void;
  onAddFormatForVideo: (video: VideoEntry) => void;
}

interface VideoThumbnailProps {
  videoId: string;
  title: string;
}

function VideoThumbnail({ videoId, title }: VideoThumbnailProps) {
  const candidates = buildYouTubeThumbnailCandidates(
    videoId,
    import.meta.env.DEV
  );
  const [sourceIndex, setSourceIndex] = useState(0);
  const activeSrc = candidates[sourceIndex];

  if (!activeSrc) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950/60 to-slate-950 text-slate-400 px-4 text-center">
        <Video className="w-9 h-9 text-indigo-400/70 mb-2" />
        <span className="text-xs font-medium text-slate-300">
          {candidates.length > 0
            ? 'Thumbnail unavailable'
            : 'Custom Video Entry'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={activeSrc}
      alt={title}
      referrerPolicy="no-referrer"
      onError={() => setSourceIndex((i) => i + 1)}
      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90"
    />
  );
}

interface VideoCardProps {
  video: VideoEntry;
  isDark: boolean;
  onOpenVideo: (videoId: string, format?: string) => void;
  onToggleFavorite: (video: VideoEntry, e: MouseEvent) => void;
  onAddFormatForVideo: (video: VideoEntry) => void;
}

function VideoCard({
  video,
  isDark,
  onOpenVideo,
  onToggleFavorite,
  onAddFormatForVideo,
}: VideoCardProps) {
  const availableFormats = Object.keys(video.summaries || {});
  const primaryFormat = availableFormats[0] || 'Actionable Advice';
  const snippetText = (video.summaries?.[primaryFormat] || '')
    .replace(/###|\*\*|`/g, '')
    .slice(0, 180);
  const totalTasks = (video.checklist || []).length;
  const completedTasks = (video.checklist || []).filter(
    (c) => c.completed
  ).length;
  const progressPct =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div
      onClick={() => onOpenVideo(video.id)}
      className={`group rounded-2xl border overflow-hidden flex flex-col justify-between transition-all duration-200 cursor-pointer hover:-translate-y-1 ${
        isDark
          ? 'bg-slate-900/70 border-slate-800/90 hover:border-indigo-500/60 hover:shadow-xl hover:shadow-indigo-950/30'
          : 'bg-white border-slate-200 hover:border-indigo-400 hover:shadow-xl hover:shadow-slate-200/70'
      }`}
    >
      <div>
        {/* Thumbnail Header */}
        <div className="relative aspect-video bg-slate-950 overflow-hidden">
          <VideoThumbnail
            key={video.videoId}
            videoId={video.videoId}
            title={video.title}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />

          {/* Top Badges */}
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
            <span
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border backdrop-blur-md ${getStatusBadgeStyle(
                video.status,
                true
              )}`}
            >
              {video.status}
            </span>

            <button
              type="button"
              onClick={(e) => onToggleFavorite(video, e)}
              className="p-2 rounded-full bg-slate-950/70 text-slate-300 hover:text-amber-400 backdrop-blur-md transition-colors"
              title="Toggle Favorite"
              aria-label="Toggle Favorite"
            >
              <Star
                className={`w-4 h-4 ${
                  video.favorite ? 'fill-amber-400 text-amber-400' : ''
                }`}
              />
            </button>
          </div>

          {/* Center Play Overlay */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="w-12 h-12 rounded-full bg-indigo-600/95 text-white flex items-center justify-center shadow-lg shadow-indigo-600/50 transform scale-90 group-hover:scale-100 transition-transform">
              <Play className="w-5 h-5 fill-current ml-0.5" />
            </div>
          </div>

          {/* Bottom Channel & Duration */}
          <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-xs text-slate-200">
            <span className="font-medium truncate max-w-[75%]">
              {video.channel}
            </span>
            <span className="px-2 py-0.5 rounded bg-slate-950/80 font-mono text-[11px]">
              {video.duration || 'Video'}
            </span>
          </div>
        </div>

        {/* Card Body */}
        <div className="p-5">
          <h2 className="font-bold text-base leading-snug mb-2 line-clamp-2 group-hover:text-indigo-400 transition-colors">
            {video.title}
          </h2>

          {/* Tags */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {(video.tags || []).map((t) => (
              <span
                key={t}
                className={`text-[11px] px-2 py-0.5 rounded-md font-medium ${
                  isDark
                    ? 'bg-slate-800 text-slate-300'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                #{t}
              </span>
            ))}
          </div>

          {/* Summary Preview */}
          <p
            className={`text-xs line-clamp-3 mb-4 leading-relaxed ${
              isDark ? 'text-slate-400' : 'text-slate-600'
            }`}
          >
            {snippetText ? `${snippetText}...` : 'No summary added yet.'}
          </p>

          {/* Available Summary Format Pills */}
          <div className="space-y-1.5 mb-4">
            <div
              className={`text-[11px] font-semibold uppercase tracking-wider ${
                isDark ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              Saved Summary Formats ({availableFormats.length})
            </div>
            <div className="flex flex-wrap gap-1.5">
              {availableFormats.map((fmt) => {
                const fmtConfig =
                  SUMMARY_FORMATS.find((f) => f.id === fmt) ||
                  SUMMARY_FORMATS[0];
                const IconComp = fmtConfig.icon;
                return (
                  <button
                    type="button"
                    key={fmt}
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenVideo(video.id, fmt);
                    }}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium border ${fmtConfig.color}`}
                  >
                    <IconComp className="w-3 h-3" />
                    {fmtConfig.shortLabel}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onAddFormatForVideo(video);
                }}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium border border-dashed transition-colors ${
                  isDark
                    ? 'border-slate-700 text-slate-400 hover:border-indigo-500 hover:text-indigo-400'
                    : 'border-slate-300 text-slate-500 hover:border-indigo-500 hover:text-indigo-600'
                }`}
              >
                <Plus className="w-3 h-3" />
                Add Format
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Card Footer: Action Progress Bar */}
      <div
        className={`px-5 py-3 border-t flex items-center justify-between ${
          isDark
            ? 'bg-slate-950/40 border-slate-800/80'
            : 'bg-slate-50 border-slate-200/70'
        }`}
      >
        <div className="flex-1 mr-4">
          <div className="flex items-center justify-between text-xs mb-1">
            <span
              className={`font-medium flex items-center gap-1.5 ${
                isDark ? 'text-slate-300' : 'text-slate-700'
              }`}
            >
              <ListChecks className="w-3.5 h-3.5 text-indigo-400" />
              Actions Completed
            </span>
            <span className="font-mono text-[11px] text-indigo-400 font-semibold">
              {completedTasks}/{totalTasks} ({progressPct}%)
            </span>
          </div>
          <div
            className={`w-full h-1.5 rounded-full overflow-hidden ${
              isDark ? 'bg-slate-800' : 'bg-slate-200'
            }`}
          >
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <span className="text-xs font-semibold text-indigo-400 group-hover:translate-x-0.5 transition-transform flex items-center gap-1 shrink-0">
          Open <ChevronRight className="w-4 h-4" />
        </span>
      </div>
    </div>
  );
}

export function GridLibraryView({
  isDark,
  videos,
  onResetFilters,
  onOpenGeneratorFresh,
  onOpenVideo,
  onToggleFavorite,
  onAddFormatForVideo,
}: GridLibraryViewProps) {
  if (videos.length === 0) {
    return (
      <div
        className={`rounded-2xl border p-12 text-center max-w-lg mx-auto my-8 ${
          isDark
            ? 'bg-slate-900/50 border-slate-800'
            : 'bg-white border-slate-200'
        }`}
      >
        <Search className="w-10 h-10 text-indigo-400 mx-auto mb-3 opacity-80" />
        <h3 className="text-lg font-bold mb-1">
          No matching video summaries found
        </h3>
        <p
          className={`text-xs mb-5 ${
            isDark ? 'text-slate-400' : 'text-slate-500'
          }`}
        >
          Try clearing your search filters or request a new AI summary for any
          YouTube URL.
        </p>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onResetFilters}
            className={`px-4 py-2 rounded-xl text-xs font-semibold ${
              isDark
                ? 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                : 'bg-slate-200 text-slate-800 hover:bg-slate-300'
            }`}
          >
            Reset Filters
          </button>
          <button
            type="button"
            onClick={onOpenGeneratorFresh}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Summarize New Video
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      {videos.map((video) => (
        <VideoCard
          key={video.id}
          video={video}
          isDark={isDark}
          onOpenVideo={onOpenVideo}
          onToggleFavorite={onToggleFavorite}
          onAddFormatForVideo={onAddFormatForVideo}
        />
      ))}
    </div>
  );
}

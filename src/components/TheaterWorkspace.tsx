import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  ListChecks,
  Play,
  Star,
  Terminal,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import { getStatusBadgeStyle, WATCH_STATUSES } from '../data/summaryFormats';
import type {
  RightPaneSection,
  SeekRequest,
  VideoEntry,
  WatchStatus,
} from '../types/video';
import { buildYouTubeEmbedUrl, isSafeHttpUrl } from '../utils/youtube';
import { ChecklistPanel } from './ChecklistPanel';
import { ScratchpadPanel } from './ScratchpadPanel';
import { SummaryPanel } from './SummaryPanel';

interface TheaterWorkspaceProps {
  isDark: boolean;
  filteredVideos: VideoEntry[];
  selectedVideo: VideoEntry | null;
  rightPaneSection: RightPaneSection;
  activeSummaryFormat: string;
  seekRequest: SeekRequest | null;
  lastClickedTimestamp: string | null;
  copiedVideoId: string | null;
  onBackToGrid: () => void;
  onSelectVideo: (videoId: string) => void;
  onChangeRightPaneSection: (section: RightPaneSection) => void;
  onSelectSummaryFormat: (format: string) => void;
  onToggleFavorite: (video: VideoEntry) => void;
  onUpdateStatus: (video: VideoEntry, status: WatchStatus) => void;
  onCopyMarkdown: (video: VideoEntry) => void;
  onRequestDeleteVideo: (videoId: string) => void;
  onAddTag: (video: VideoEntry, tag: string) => void;
  onRemoveTag: (video: VideoEntry, tag: string) => void;
  onOpenGeneratorForVideo: (video: VideoEntry, preferredFormat?: string) => void;
  onSaveSummaryEdit: (video: VideoEntry, format: string, content: string) => void;
  onDeleteSummaryFormat: (video: VideoEntry, format: string) => void;
  onToggleChecklistItem: (video: VideoEntry, itemId: string) => void;
  onAddChecklistItem: (video: VideoEntry, text: string) => void;
  onDeleteChecklistItem: (video: VideoEntry, itemId: string) => void;
  onUpdateNotes: (video: VideoEntry, notes: string) => void;
  onUpdateCodeSnippet: (video: VideoEntry, snippet: string) => void;
  onCopyCodeSnippet: (snippet: string) => void;
  onTimestampClick: (videoId: string, seconds: number, label: string) => void;
}

interface YouTubePlayerFrameProps {
  video: VideoEntry;
  seekRequest: SeekRequest | null;
  isDark: boolean;
}

function YouTubePlayerFrame({
  video,
  seekRequest,
  isDark,
}: YouTubePlayerFrameProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [isIframeLoaded, setIsIframeLoaded] = useState(false);

  // Capture initial seek seconds once at mount so subsequent seeks for the same
  // video use postMessage without mutating iframe src and reloading playback.
  const [initialEmbedState] = useState(() => {
    const matchesVideo = Boolean(
      seekRequest && seekRequest.videoId === video.videoId
    );
    const startSeconds = matchesVideo && seekRequest ? seekRequest.seconds : 0;
    return {
      src: buildYouTubeEmbedUrl(video.videoId, {
        startSeconds,
        autoplay: matchesVideo,
      }),
      handledNonce: matchesVideo && seekRequest ? seekRequest.nonce : null,
    };
  });

  const lastHandledNonceRef = useRef<number | null>(
    initialEmbedState.handledNonce
  );

  useEffect(() => {
    if (!isIframeLoaded || !seekRequest) return;
    if (seekRequest.videoId !== video.videoId) return;
    if (seekRequest.nonce === lastHandledNonceRef.current) return;

    const contentWindow = iframeRef.current?.contentWindow;
    if (!contentWindow) return;

    lastHandledNonceRef.current = seekRequest.nonce;
    try {
      contentWindow.postMessage(
        JSON.stringify({
          event: 'command',
          func: 'seekTo',
          args: [seekRequest.seconds, true],
        }),
        '*'
      );
      contentWindow.postMessage(
        JSON.stringify({
          event: 'command',
          func: 'playVideo',
          args: [],
        }),
        '*'
      );
    } catch (err) {
      console.warn('PostMessage seek fallback:', err);
    }
  }, [isIframeLoaded, seekRequest, video.videoId]);

  if (!initialEmbedState.src) {
    return (
      <div
        className={`aspect-video flex flex-col items-center justify-center p-6 text-center ${
          isDark
            ? 'bg-gradient-to-br from-slate-950 via-indigo-950/40 to-slate-950 text-slate-300'
            : 'bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-slate-200'
        }`}
      >
        <Video className="w-10 h-10 text-indigo-400 mb-2.5" />
        <p className="text-sm font-semibold">Custom Knowledge Entry</p>
        <p className="text-xs text-slate-400 mt-1 max-w-sm">
          No embedded YouTube stream is linked to this item. You can still edit
          summaries, checklists, and scratchpad notes side by side.
        </p>
        {isSafeHttpUrl(video.url) && (
          <a
            href={video.url}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white"
          >
            Open Source Link <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>
    );
  }

  return (
    <div className="aspect-video bg-black relative">
      <iframe
        ref={iframeRef}
        src={initialEmbedState.src}
        title={video.title}
        onLoad={() => setIsIframeLoaded(true)}
        className="w-full h-full border-0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}

export function TheaterWorkspace({
  isDark,
  filteredVideos,
  selectedVideo,
  rightPaneSection,
  activeSummaryFormat,
  seekRequest,
  lastClickedTimestamp,
  copiedVideoId,
  onBackToGrid,
  onSelectVideo,
  onChangeRightPaneSection,
  onSelectSummaryFormat,
  onToggleFavorite,
  onUpdateStatus,
  onCopyMarkdown,
  onRequestDeleteVideo,
  onAddTag,
  onRemoveTag,
  onOpenGeneratorForVideo,
  onSaveSummaryEdit,
  onDeleteSummaryFormat,
  onToggleChecklistItem,
  onAddChecklistItem,
  onDeleteChecklistItem,
  onUpdateNotes,
  onUpdateCodeSnippet,
  onCopyCodeSnippet,
  onTimestampClick,
}: TheaterWorkspaceProps) {
  const [newTagInput, setNewTagInput] = useState('');

  const handleTagSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedVideo || !newTagInput.trim()) return;
    onAddTag(selectedVideo, newTagInput.trim());
    setNewTagInput('');
  };

  return (
    <div className="space-y-4">
      {/* Top Mini Video Selector Bar in Theater Mode */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={onBackToGrid}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border shrink-0 transition-colors ${
            isDark
              ? 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
          }`}
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Grid
        </button>

        <div
          className={`h-5 w-[1px] mx-1 shrink-0 ${
            isDark ? 'bg-slate-800' : 'bg-slate-300'
          }`}
        />

        {filteredVideos.map((v) => (
          <button
            type="button"
            key={v.id}
            onClick={() => onSelectVideo(v.id)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all shrink-0 max-w-xs ${
              selectedVideo?.id === v.id
                ? isDark
                  ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300 shadow-sm'
                  : 'bg-indigo-50 border-indigo-500 text-indigo-700 shadow-sm'
                : isDark
                ? 'bg-slate-900/70 border-slate-800 text-slate-400 hover:text-slate-200'
                : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            <Play
              className={`w-3 h-3 shrink-0 ${
                selectedVideo?.id === v.id
                  ? 'text-indigo-400 fill-indigo-400'
                  : ''
              }`}
            />
            <span className="truncate">{v.title}</span>
          </button>
        ))}
      </div>

      {selectedVideo ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT PANE (5 Cols): INLINE YOUTUBE PLAYER & METADATA */}
          <div className="lg:col-span-5 lg:sticky lg:top-20 space-y-4">
            <div
              className={`rounded-2xl border overflow-hidden shadow-xl ${
                isDark
                  ? 'bg-slate-900 border-slate-800'
                  : 'bg-white border-slate-200'
              }`}
            >
              <YouTubePlayerFrame
                key={selectedVideo.videoId}
                video={selectedVideo}
                seekRequest={seekRequest}
                isDark={isDark}
              />

              {/* Player Status & Active Timestamp Indicator Bar */}
              <div
                className={`px-4 py-2.5 border-b flex items-center justify-between text-xs ${
                  isDark
                    ? 'bg-slate-950/70 border-slate-800 text-slate-300'
                    : 'bg-slate-100 border-slate-200 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500" />
                  </span>
                  <span>
                    Click any{' '}
                    <code className="text-indigo-400 font-mono">[MM:SS]</code>{' '}
                    badge in the summary to jump player
                  </span>
                </div>

                {lastClickedTimestamp && (
                  <span
                    className={`px-2 py-0.5 rounded font-mono font-semibold border ${
                      isDark
                        ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
                        : 'bg-indigo-100 text-indigo-700 border-indigo-300'
                    }`}
                  >
                    Seeked: {lastClickedTimestamp}
                  </span>
                )}
              </div>

              {/* Video Metadata & Controls */}
              <div className="p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold leading-snug">
                      {selectedVideo.title}
                    </h2>
                    <div
                      className={`flex items-center gap-3 mt-1 text-xs ${
                        isDark ? 'text-slate-400' : 'text-slate-500'
                      }`}
                    >
                      <span>{selectedVideo.channel}</span>
                      {isSafeHttpUrl(selectedVideo.url) && (
                        <>
                          <span>•</span>
                          <a
                            href={selectedVideo.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-indigo-400 hover:underline"
                          >
                            Watch on YouTube <ExternalLink className="w-3 h-3" />
                          </a>
                        </>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleFavorite(selectedVideo)}
                    aria-label="Toggle Favorite"
                    className={`p-2 rounded-xl border transition-colors ${
                      selectedVideo.favorite
                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-400'
                        : isDark
                        ? 'bg-slate-800 border-slate-700 text-slate-400'
                        : 'bg-slate-100 border-slate-200 text-slate-500'
                    }`}
                  >
                    <Star
                      className={`w-4 h-4 ${
                        selectedVideo.favorite ? 'fill-amber-400' : ''
                      }`}
                    />
                  </button>
                </div>

                {/* Watch Status & Quick Actions Row */}
                <div
                  className={`flex flex-wrap items-center justify-between gap-2 pt-3 border-t ${
                    isDark ? 'border-slate-800/60' : 'border-slate-200'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`text-xs mr-1 ${
                        isDark ? 'text-slate-400' : 'text-slate-500'
                      }`}
                    >
                      Status:
                    </span>
                    {WATCH_STATUSES.map((st) => (
                      <button
                        type="button"
                        key={st}
                        onClick={() => onUpdateStatus(selectedVideo, st)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
                          selectedVideo.status === st
                            ? getStatusBadgeStyle(st, isDark)
                            : isDark
                            ? 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                            : 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onCopyMarkdown(selectedVideo)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        isDark
                          ? 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
                          : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {copiedVideoId === selectedVideo.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Copied MD</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Markdown</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onRequestDeleteVideo(selectedVideo.id)}
                      title="Delete Video"
                      aria-label="Delete Video"
                      className="p-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Tag Manager */}
                <div
                  className={`pt-3 border-t ${
                    isDark ? 'border-slate-800/60' : 'border-slate-200'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(selectedVideo.tags || []).map((tag) => (
                      <span
                        key={tag}
                        className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full ${
                          isDark
                            ? 'bg-slate-800 text-slate-300'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        #{tag}
                        <button
                          type="button"
                          onClick={() => onRemoveTag(selectedVideo, tag)}
                          aria-label={`Remove tag ${tag}`}
                          className="hover:text-rose-400 ml-0.5"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}

                    <form
                      onSubmit={handleTagSubmit}
                      className="inline-flex items-center"
                    >
                      <input
                        type="text"
                        value={newTagInput}
                        onChange={(e) => setNewTagInput(e.target.value)}
                        placeholder="+ Add tag..."
                        className={`px-2.5 py-1 text-xs rounded-full border outline-none w-24 focus:w-32 transition-all ${
                          isDark
                            ? 'bg-slate-950 border-slate-800 text-slate-200 focus:border-indigo-500'
                            : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-indigo-500'
                        }`}
                      />
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT PANE (7 Cols): SUMMARIES, CHECKLIST & SCRATCHPAD */}
          <div
            className={`lg:col-span-7 rounded-2xl border overflow-hidden shadow-xl ${
              isDark
                ? 'bg-slate-900 border-slate-800'
                : 'bg-white border-slate-200'
            }`}
          >
            {/* Primary Workspace Navigation Tabs */}
            <div
              className={`flex items-center justify-between px-4 pt-3 border-b ${
                isDark
                  ? 'bg-slate-950/60 border-slate-800'
                  : 'bg-slate-100/80 border-slate-200'
              }`}
            >
              <div className="flex items-center gap-1 overflow-x-auto">
                <button
                  type="button"
                  onClick={() => onChangeRightPaneSection('summaries')}
                  className={`flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-all whitespace-nowrap ${
                    rightPaneSection === 'summaries'
                      ? 'border-indigo-500 text-indigo-400'
                      : isDark
                      ? 'border-transparent text-slate-400 hover:text-slate-200'
                      : 'border-transparent text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <BookOpen className="w-4 h-4" />
                  <span>AI Summaries</span>
                  <span
                    className={`px-1.5 py-0.5 text-[10px] rounded-full ${
                      isDark
                        ? 'bg-indigo-500/20 text-indigo-300'
                        : 'bg-indigo-100 text-indigo-700'
                    }`}
                  >
                    {Object.keys(selectedVideo.summaries || {}).length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onChangeRightPaneSection('checklist')}
                  className={`flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-all whitespace-nowrap ${
                    rightPaneSection === 'checklist'
                      ? 'border-indigo-500 text-indigo-400'
                      : isDark
                      ? 'border-transparent text-slate-400 hover:text-slate-200'
                      : 'border-transparent text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <ListChecks className="w-4 h-4" />
                  <span>Action Checklist</span>
                  <span
                    className={`px-1.5 py-0.5 text-[10px] rounded-full ${
                      isDark
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {(selectedVideo.checklist || []).filter((c) => c.completed)
                      .length}
                    /{(selectedVideo.checklist || []).length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onChangeRightPaneSection('scratchpad')}
                  className={`flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-all whitespace-nowrap ${
                    rightPaneSection === 'scratchpad'
                      ? 'border-indigo-500 text-indigo-400'
                      : isDark
                      ? 'border-transparent text-slate-400 hover:text-slate-200'
                      : 'border-transparent text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <Terminal className="w-4 h-4" />
                  <span>Notes & Code Scratchpad</span>
                </button>
              </div>
            </div>

            {rightPaneSection === 'summaries' && (
              <SummaryPanel
                video={selectedVideo}
                activeFormat={activeSummaryFormat}
                isDark={isDark}
                onSelectFormat={onSelectSummaryFormat}
                onGenerateNewFormat={() =>
                  onOpenGeneratorForVideo(selectedVideo)
                }
                onSaveSummaryEdit={(format, content) =>
                  onSaveSummaryEdit(selectedVideo, format, content)
                }
                onDeleteSummaryFormat={(format) =>
                  onDeleteSummaryFormat(selectedVideo, format)
                }
                onTimestampClick={(seconds, label) =>
                  onTimestampClick(selectedVideo.videoId, seconds, label)
                }
                onToggleChecklistItem={(itemId) =>
                  onToggleChecklistItem(selectedVideo, itemId)
                }
                onOpenChecklistTab={() => onChangeRightPaneSection('checklist')}
              />
            )}

            {rightPaneSection === 'checklist' && (
              <ChecklistPanel
                checklist={selectedVideo.checklist || []}
                isDark={isDark}
                onToggleItem={(itemId) =>
                  onToggleChecklistItem(selectedVideo, itemId)
                }
                onAddItem={(text) => onAddChecklistItem(selectedVideo, text)}
                onDeleteItem={(itemId) =>
                  onDeleteChecklistItem(selectedVideo, itemId)
                }
              />
            )}

            {rightPaneSection === 'scratchpad' && (
              <ScratchpadPanel
                notes={selectedVideo.notes || ''}
                codeSnippet={selectedVideo.codeSnippet || ''}
                isDark={isDark}
                onChangeNotes={(notes) => onUpdateNotes(selectedVideo, notes)}
                onChangeCodeSnippet={(snippet) =>
                  onUpdateCodeSnippet(selectedVideo, snippet)
                }
                onCopySnippet={() =>
                  onCopyCodeSnippet(selectedVideo.codeSnippet || '')
                }
                onTimestampClick={(seconds, label) =>
                  onTimestampClick(selectedVideo.videoId, seconds, label)
                }
              />
            )}
          </div>
        </div>
      ) : (
        <div
          className={`rounded-2xl border p-12 text-center ${
            isDark
              ? 'bg-slate-900/50 border-slate-800 text-slate-400'
              : 'bg-white border-slate-200 text-slate-500'
          }`}
        >
          No videos in your library yet. Click{' '}
          <strong className="text-indigo-400">Request AI Summary</strong> to
          add one.
        </div>
      )}
    </div>
  );
}

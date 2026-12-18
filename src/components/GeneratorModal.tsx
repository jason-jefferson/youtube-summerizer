import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ChevronDown,
  Copy,
  RefreshCw,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import { SUMMARY_FORMATS } from '../data/summaryFormats';
import {
  GeminiConfigError,
  generateVideoSummary,
} from '../services/gemini';
import { fetchYouTubeMetadata } from '../services/youtubeMeta';
import type {
  GeminiSettings,
  SummaryFormatId,
  VideoEntry,
} from '../types/video';
import { buildChatSummaryPrompt } from '../utils/markdown';
import { extractYouTubeId, isValidYouTubeId } from '../utils/youtube';

interface GeneratorModalProps {
  isDark: boolean;
  videos: VideoEntry[];
  initialVideo: VideoEntry | null;
  initialFormat: SummaryFormatId;
  hasGeminiKey: boolean;
  activeModelName: string;
  geminiSettings: GeminiSettings;
  onClose: () => void;
  onOpenSettings: () => void;
  onSaveVideo: (
    video: VideoEntry,
    format: SummaryFormatId,
    toastMessage: string
  ) => Promise<void> | void;
  onNotify: (msg: string) => void;
}

export function GeneratorModal({
  isDark,
  videos,
  initialVideo,
  initialFormat,
  hasGeminiKey,
  activeModelName,
  geminiSettings,
  onClose,
  onOpenSettings,
  onSaveVideo,
  onNotify,
}: GeneratorModalProps) {
  const [genUrl, setGenUrl] = useState(initialVideo?.url || '');
  const [genTitle, setGenTitle] = useState(initialVideo?.title || '');
  const [genChannel, setGenChannel] = useState(initialVideo?.channel || '');
  const [genFormat, setGenFormat] = useState<SummaryFormatId>(initialFormat);
  const [genCustomFocus, setGenCustomFocus] = useState('');
  const [genTranscript, setGenTranscript] = useState('');
  const [genExternalSummary, setGenExternalSummary] = useState('');
  const [genTags, setGenTags] = useState(
    initialVideo ? (initialVideo.tags || []).join(', ') : 'AI Workflows, Tutorial'
  );
  const [genMode, setGenMode] = useState<'ai' | 'paste'>(
    hasGeminiKey ? 'ai' : 'paste'
  );
  const [isFetchingMeta, setIsFetchingMeta] = useState(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [showAdvancedContext, setShowAdvancedContext] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const metaFetchSeqRef = useRef(0);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isGeneratingAI) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isGeneratingAI, onClose]);

  const extractedPreviewId = extractYouTubeId(genUrl);

  const handleUrlInputChange = async (val: string) => {
    setGenUrl(val);
    setFormError(null);
    const extractedId = extractYouTubeId(val);
    if (!extractedId) return;

    const existing = videos.find((v) => v.videoId === extractedId);
    if (existing) {
      setGenTitle(existing.title);
      setGenChannel(existing.channel || '');
      setGenTags((existing.tags || []).join(', '));
      return;
    }

    const requestSeq = ++metaFetchSeqRef.current;
    setIsFetchingMeta(true);
    try {
      const meta = await fetchYouTubeMetadata(extractedId);
      if (requestSeq !== metaFetchSeqRef.current) return;
      if (meta?.title) setGenTitle(meta.title);
      if (meta?.channel) setGenChannel(meta.channel);
    } finally {
      if (requestSeq === metaFetchSeqRef.current) {
        setIsFetchingMeta(false);
      }
    }
  };

  const handleCopyPromptForChat = () => {
    const promptText = buildChatSummaryPrompt({
      url: genUrl,
      title: genTitle,
      format: genFormat,
      customFocus: genCustomFocus,
    });
    navigator.clipboard.writeText(promptText);
    onNotify('Prompt copied! Paste it into chat anytime.');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedUrl = genUrl.trim();
    if (!trimmedUrl) {
      setFormError('Please enter a YouTube URL, video ID, or topic title.');
      return;
    }

    const extractedId = extractYouTubeId(trimmedUrl);
    const resolvedId =
      extractedId || `custom-${Date.now().toString().slice(-6)}`;
    const cleanTitle =
      genTitle.trim() ||
      (extractedId ? `YouTube Video (${extractedId})` : trimmedUrl);
    const cleanChannel = genChannel.trim() || 'YouTube Creator';
    const parsedTags = genTags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const existingVideo = videos.find(
      (v) => v.videoId === resolvedId || v.id === resolvedId
    );

    const safeUrl = isValidYouTubeId(resolvedId)
      ? `https://youtu.be/${resolvedId}`
      : trimmedUrl.startsWith('http://') || trimmedUrl.startsWith('https://')
      ? trimmedUrl
      : '';

    // Mode 1: Paste external summary directly (strictly validated; never falls through)
    if (genMode === 'paste') {
      const pasted = genExternalSummary.trim();
      if (!pasted) {
        setFormError(
          'Please paste a summary before saving, or switch to Gemini AI mode.'
        );
        return;
      }

      const updatedVideo: VideoEntry = existingVideo
        ? {
            ...existingVideo,
            title: cleanTitle,
            channel: cleanChannel,
            tags: Array.from(
              new Set([...(existingVideo.tags || []), ...parsedTags])
            ),
            summaries: {
              ...(existingVideo.summaries || {}),
              [genFormat]: pasted,
            },
          }
        : {
            id: resolvedId,
            videoId: resolvedId,
            url: safeUrl,
            title: cleanTitle,
            channel: cleanChannel,
            duration: 'Video',
            addedAt: new Date().toISOString(),
            status: 'To Watch',
            favorite: false,
            tags: parsedTags.length ? parsedTags : ['Tutorial'],
            summaries: {
              [genFormat]: pasted,
            },
            checklist: [
              {
                id: `chk-${Date.now()}-1`,
                text: `Review ${genFormat} notes and implement key takeaways`,
                completed: false,
              },
            ],
            notes: '',
            codeSnippet: '',
          };

      await onSaveVideo(
        updatedVideo,
        genFormat,
        `Saved "${genFormat}" summary to library!`
      );
      onClose();
      return;
    }

    // Mode 2: Generate via Gemini API
    if (!hasGeminiKey) {
      setFormError(
        'No Gemini API key is configured. Add one in Settings or switch to Paste Summary mode.'
      );
      return;
    }

    setIsGeneratingAI(true);
    try {
      const generated = await generateVideoSummary({
        videoId: resolvedId,
        url: safeUrl || trimmedUrl,
        title: cleanTitle,
        channel: cleanChannel,
        format: genFormat,
        customFocus: genCustomFocus.trim(),
        transcript: genTranscript.trim(),
        settings: geminiSettings,
      });

      const newChecklistObjects = generated.actionItems.map((text, idx) => ({
        id: `chk-${Date.now()}-${idx}`,
        text,
        completed: false,
      }));

      const updatedVideo: VideoEntry = existingVideo
        ? {
            ...existingVideo,
            title: cleanTitle,
            channel: cleanChannel,
            tags: Array.from(
              new Set([
                ...(existingVideo.tags || []),
                ...parsedTags,
                ...generated.suggestedTags,
              ])
            ).slice(0, 6),
            summaries: {
              ...(existingVideo.summaries || {}),
              [genFormat]: generated.summaryMarkdown,
            },
            checklist:
              existingVideo.checklist && existingVideo.checklist.length > 0
                ? existingVideo.checklist
                : newChecklistObjects,
            codeSnippet:
              existingVideo.codeSnippet || generated.codeOrPromptSnippet,
          }
        : {
            id: resolvedId,
            videoId: resolvedId,
            url: safeUrl,
            title: cleanTitle,
            channel: cleanChannel,
            duration: 'AI Analyzed',
            addedAt: new Date().toISOString(),
            status: 'In Progress',
            favorite: false,
            tags: Array.from(
              new Set([...parsedTags, ...generated.suggestedTags])
            ).slice(0, 5),
            summaries: {
              [genFormat]: generated.summaryMarkdown,
            },
            checklist: newChecklistObjects,
            notes: genCustomFocus ? `Custom Focus: ${genCustomFocus}` : '',
            codeSnippet: generated.codeOrPromptSnippet,
          };

      await onSaveVideo(
        updatedVideo,
        genFormat,
        `Generated "${genFormat}" summary!`
      );
      onClose();
    } catch (err) {
      if (err instanceof GeminiConfigError) {
        setFormError(err.message);
      } else {
        const message =
          err instanceof Error
            ? err.message
            : 'AI generation encountered an unexpected error.';
        setFormError(
          `${message} You can check your key/model in Settings or switch to Paste Summary mode.`
        );
      }
    } finally {
      setIsGeneratingAI(false);
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget && !isGeneratingAI) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="generator-modal-title"
        className={`w-full max-w-2xl rounded-2xl border shadow-2xl overflow-hidden my-8 ${
          isDark
            ? 'bg-slate-900 border-slate-800 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        {/* Modal Header */}
        <div
          className={`px-6 py-4 bg-gradient-to-r from-indigo-600/20 via-violet-600/15 to-transparent border-b flex items-center justify-between ${
            isDark ? 'border-slate-800' : 'border-slate-200'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-indigo-600 text-white">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 id="generator-modal-title" className="text-base font-bold">
                Request AI Video Summary
              </h3>
              <p
                className={`text-xs ${
                  isDark ? 'text-slate-400' : 'text-slate-600'
                }`}
              >
                Generate a structured summary with clickable [MM:SS]
                timestamps or import from chat
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isGeneratingAI}
            aria-label="Close modal"
            className={`p-1.5 rounded-lg disabled:opacity-40 ${
              isDark
                ? 'text-slate-400 hover:text-white'
                : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-4 max-h-[82vh] overflow-y-auto"
        >
          {/* YouTube URL & Tags */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-7">
              <label className="block text-xs font-semibold mb-1">
                YouTube Video URL or ID *
              </label>
              <input
                type="text"
                required
                value={genUrl}
                onChange={(e) => void handleUrlInputChange(e.target.value)}
                placeholder="https://youtu.be/XxWqn2QB-oM"
                className={`w-full px-3.5 py-2 text-sm rounded-xl border outline-none ${
                  isDark
                    ? 'bg-slate-950 border-slate-800 text-slate-100 focus:border-indigo-500'
                    : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-indigo-500'
                }`}
              />
              {genUrl.trim() && !extractedPreviewId && (
                <p
                  className={`mt-1 text-[11px] ${
                    isDark ? 'text-amber-400' : 'text-amber-700'
                  }`}
                >
                  Not recognized as a YouTube URL or 11-char ID — will save as a
                  custom entry without an embedded player.
                </p>
              )}
            </div>
            <div className="sm:col-span-5">
              <label className="block text-xs font-semibold mb-1">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                value={genTags}
                onChange={(e) => setGenTags(e.target.value)}
                placeholder="AI Workflows, Unity, CLI"
                className={`w-full px-3.5 py-2 text-sm rounded-xl border outline-none ${
                  isDark
                    ? 'bg-slate-950 border-slate-800 text-slate-100 focus:border-indigo-500'
                    : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-indigo-500'
                }`}
              />
            </div>
          </div>

          {/* Video Title */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold">Video Title</label>
              {isFetchingMeta && (
                <span className="text-[11px] text-indigo-400 flex items-center gap-1">
                  <RefreshCw className="w-3 h-3 animate-spin" /> Auto-fetching
                  YouTube title...
                </span>
              )}
            </div>
            <input
              type="text"
              value={genTitle}
              onChange={(e) => setGenTitle(e.target.value)}
              placeholder="Auto-filled from YouTube URL or enter custom title..."
              className={`w-full px-3.5 py-2 text-sm rounded-xl border outline-none ${
                isDark
                  ? 'bg-slate-950 border-slate-800 text-slate-100 focus:border-indigo-500'
                  : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-indigo-500'
              }`}
            />
          </div>

          {/* Summary Format Selector */}
          <div>
            <label className="block text-xs font-semibold mb-2">
              Choose Summary Format (Adds as a tab if video already exists)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SUMMARY_FORMATS.map((fmt) => {
                const IconComp = fmt.icon;
                const isSelected = genFormat === fmt.id;
                return (
                  <button
                    type="button"
                    key={fmt.id}
                    onClick={() => setGenFormat(fmt.id)}
                    className={`p-3 rounded-xl border text-left cursor-pointer transition-all flex items-start gap-3 ${
                      isSelected
                        ? 'bg-indigo-600/15 border-indigo-500 ring-1 ring-indigo-500'
                        : isDark
                        ? 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                        : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div
                      className={`p-2 rounded-lg border ${fmt.color} shrink-0 mt-0.5`}
                    >
                      <IconComp className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold">{fmt.label}</div>
                      <div
                        className={`text-[11px] leading-snug mt-0.5 ${
                          isDark ? 'text-slate-400' : 'text-slate-600'
                        }`}
                      >
                        {fmt.description}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Focus / Question Input */}
          <div>
            <label className="block text-xs font-semibold mb-1">
              Custom Focus or Specific Question (Optional)
            </label>
            <input
              type="text"
              value={genCustomFocus}
              onChange={(e) => setGenCustomFocus(e.target.value)}
              placeholder="e.g., Focus on CLI flags, or How do I apply the Night Test to my service?"
              className={`w-full px-3.5 py-2 text-sm rounded-xl border outline-none ${
                isDark
                  ? 'bg-slate-950 border-slate-800 text-slate-100 focus:border-indigo-500'
                  : 'bg-slate-50 border-slate-300 text-slate-900 focus:border-indigo-500'
              }`}
            />
          </div>

          {/* Mode Switcher */}
          <div
            className={`pt-3 border-t ${
              isDark ? 'border-slate-800' : 'border-slate-200'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setGenMode('ai');
                    setFormError(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    genMode === 'ai'
                      ? 'bg-indigo-600 text-white'
                      : isDark
                      ? 'bg-slate-800 text-slate-400 hover:text-slate-200'
                      : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Generate with Built-in Gemini AI
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setGenMode('paste');
                    setFormError(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    genMode === 'paste'
                      ? 'bg-indigo-600 text-white'
                      : isDark
                      ? 'bg-slate-800 text-slate-400 hover:text-slate-200'
                      : 'bg-slate-100 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Paste Summary from Chat
                </button>
              </div>

              <button
                type="button"
                onClick={handleCopyPromptForChat}
                className="text-xs text-indigo-400 hover:underline flex items-center gap-1"
              >
                <Copy className="w-3 h-3" /> Copy Prompt for Main Chat
              </button>
            </div>

            {genMode === 'ai' ? (
              <div className="space-y-3">
                {!hasGeminiKey && (
                  <div
                    className={`p-3.5 rounded-xl border text-xs space-y-2 ${
                      isDark
                        ? 'bg-amber-950/30 border-amber-500/30 text-amber-200'
                        : 'bg-amber-50 border-amber-300 text-amber-900'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold">
                          Gemini API key not configured
                        </p>
                        <p className="opacity-90 mt-0.5">
                          Add a key in Settings or <code>.env.local</code> (
                          <code>VITE_GEMINI_API_KEY</code>) to generate with{' '}
                          <code>{activeModelName}</code>, or paste a summary
                          from chat.
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pl-6">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenSettings();
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white"
                      >
                        <Settings className="w-3 h-3" />
                        Open Settings
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setGenMode('paste');
                          setFormError(null);
                        }}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                          isDark
                            ? 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800'
                            : 'bg-white border-amber-300 text-amber-900 hover:bg-amber-100'
                        }`}
                      >
                        Switch to Paste Mode
                      </button>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setShowAdvancedContext(!showAdvancedContext)}
                  className={`text-xs flex items-center gap-1 mb-2 ${
                    isDark
                      ? 'text-slate-400 hover:text-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      showAdvancedContext ? 'rotate-180' : ''
                    }`}
                  />
                  Optional: Paste YouTube Transcript / Raw Notes for 100% Exact
                  Timestamps
                </button>
                {showAdvancedContext && (
                  <textarea
                    rows={4}
                    value={genTranscript}
                    onChange={(e) => setGenTranscript(e.target.value)}
                    placeholder="Paste raw YouTube transcript or video description chapters here so Gemini can extract exact [MM:SS] markers..."
                    className={`w-full p-3 text-xs rounded-xl border outline-none font-mono ${
                      isDark
                        ? 'bg-slate-950 border-slate-800 text-slate-200 focus:border-indigo-500'
                        : 'bg-slate-50 border-slate-300 text-slate-800 focus:border-indigo-500'
                    }`}
                  />
                )}
              </div>
            ) : (
              <textarea
                rows={5}
                value={genExternalSummary}
                onChange={(e) => {
                  setGenExternalSummary(e.target.value);
                  setFormError(null);
                }}
                placeholder="Paste a summary from our chat here (any [MM:SS] timestamps will automatically become clickable player buttons!)..."
                className={`w-full p-3 text-xs rounded-xl border outline-none ${
                  isDark
                    ? 'bg-slate-950 border-slate-800 text-slate-200 focus:border-indigo-500'
                    : 'bg-slate-50 border-slate-300 text-slate-800 focus:border-indigo-500'
                }`}
              />
            )}
          </div>

          {/* Inline Error Banner */}
          {formError && (
            <div
              role="alert"
              className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                isDark
                  ? 'bg-rose-950/40 border-rose-500/40 text-rose-200'
                  : 'bg-rose-50 border-rose-300 text-rose-800'
              }`}
            >
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          {/* Submit Footer */}
          <div
            className={`flex items-center justify-end gap-3 pt-3 border-t ${
              isDark ? 'border-slate-800' : 'border-slate-200'
            }`}
          >
            <button
              type="button"
              onClick={onClose}
              disabled={isGeneratingAI}
              className={`px-4 py-2 rounded-xl text-xs font-semibold disabled:opacity-40 ${
                isDark
                  ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-300'
              }`}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isGeneratingAI || (genMode === 'ai' && !hasGeminiKey)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-lg shadow-indigo-600/30 disabled:opacity-50"
            >
              {isGeneratingAI ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Generating {genFormat}...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {genMode === 'paste'
                      ? 'Save Summary to Dashboard'
                      : `Generate ${genFormat}`}
                  </span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

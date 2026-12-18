import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { BackupModal } from './components/BackupModal';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { FilterBar } from './components/FilterBar';
import { GeneratorModal } from './components/GeneratorModal';
import { GridLibraryView } from './components/GridLibraryView';
import { Header } from './components/Header';
import { SettingsModal } from './components/SettingsModal';
import { TheaterWorkspace } from './components/TheaterWorkspace';
import {
  deleteVideoFromCloud,
  flushPendingCloudWrites,
  isCloudSyncConfigured,
  subscribeToCloudLibrary,
  syncAllVideosToCloud,
  syncVideoToCloud,
} from './services/firebaseSync';
import { resolveGeminiConfig } from './services/gemini';
import {
  clearGeminiSettings,
  loadGeminiSettings,
  loadLocalVideos,
  loadTheme,
  resetLocalVideosToSeed,
  saveGeminiSettings,
  saveLocalVideos,
  saveTheme,
} from './services/storage';
import type {
  GeminiSettings,
  RightPaneSection,
  SeekRequest,
  SummaryFormatId,
  SyncMode,
  VideoEntry,
  ViewMode,
  WatchStatus,
} from './types/video';
import { exportVideoToMarkdown } from './utils/markdown';
import { formatSecondsToTimestamp } from './utils/youtube';

interface GeneratorModalState {
  open: boolean;
  initialVideo: VideoEntry | null;
  initialFormat: SummaryFormatId;
  sessionKey: number;
}

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => loadTheme() === 'dark');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');

  const [videos, setVideos] = useState<VideoEntry[]>(() => loadLocalVideos());
  const [selectedVideoId, setSelectedVideoId] = useState<string>(
    () => loadLocalVideos()[0]?.id ?? ''
  );

  const [rightPaneSection, setRightPaneSection] =
    useState<RightPaneSection>('summaries');
  const [activeSummaryFormat, setActiveSummaryFormat] =
    useState<string>('Actionable Advice');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | WatchStatus>('All');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [selectedTag, setSelectedTag] = useState('All');
  const [selectedFormatFilter, setSelectedFormatFilter] = useState('All');

  const seekNonceRef = useRef(0);
  const [seekRequest, setSeekRequest] = useState<SeekRequest | null>(null);
  const [lastClickedTimestamp, setLastClickedTimestamp] = useState<
    string | null
  >(null);

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [geminiSettings, setGeminiSettings] = useState<GeminiSettings>(() =>
    loadGeminiSettings()
  );
  const [syncMode, setSyncMode] = useState<SyncMode>('local');

  const [generatorModal, setGeneratorModal] = useState<GeneratorModalState>({
    open: false,
    initialVideo: null,
    initialFormat: 'Actionable Advice',
    sessionKey: 0,
  });
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [deleteConfirmVideoId, setDeleteConfirmVideoId] = useState<
    string | null
  >(null);

  const resolvedGemini = useMemo(
    () => resolveGeminiConfig(geminiSettings),
    [geminiSettings]
  );

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  // Persist videos and theme to localStorage whenever state updates
  useEffect(() => {
    saveLocalVideos(videos);
  }, [videos]);

  useEffect(() => {
    saveTheme(isDark ? 'dark' : 'light');
  }, [isDark]);

  // Optional Firestore real-time subscription when configured
  useEffect(() => {
    if (!isCloudSyncConfigured()) return;
    const seedVideos = loadLocalVideos();
    const unsubscribe = subscribeToCloudLibrary({
      seedVideos,
      onVideos: (cloudVideos) => {
        setVideos(cloudVideos);
      },
      onStatusChange: (connected) => {
        setSyncMode(connected ? 'cloud' : 'local');
      },
    });
    return () => {
      unsubscribe();
      void flushPendingCloudWrites();
    };
  }, []);

  const selectedVideo = useMemo(
    () => videos.find((v) => v.id === selectedVideoId) || videos[0] || null,
    [videos, selectedVideoId]
  );

  const effectiveSummaryFormat = useMemo(() => {
    if (!selectedVideo) return activeSummaryFormat;
    const availableFormats = Object.keys(selectedVideo.summaries || {});
    if (availableFormats.length === 0) return activeSummaryFormat;
    return availableFormats.includes(activeSummaryFormat)
      ? activeSummaryFormat
      : availableFormats[0];
  }, [selectedVideo, activeSummaryFormat]);

  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    videos.forEach((v) => (v.tags || []).forEach((t) => tagSet.add(t)));
    return ['All', ...Array.from(tagSet)];
  }, [videos]);

  const filteredVideos = useMemo(() => {
    return videos.filter((video) => {
      if (statusFilter !== 'All' && video.status !== statusFilter) return false;
      if (favoritesOnly && !video.favorite) return false;
      if (selectedTag !== 'All' && !(video.tags || []).includes(selectedTag)) {
        return false;
      }
      if (
        selectedFormatFilter !== 'All' &&
        !Object.keys(video.summaries || {}).includes(selectedFormatFilter)
      ) {
        return false;
      }
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        const inTitle = (video.title || '').toLowerCase().includes(q);
        const inChannel = (video.channel || '').toLowerCase().includes(q);
        const inTags = (video.tags || []).some((t) =>
          t.toLowerCase().includes(q)
        );
        const inSummaries = Object.values(video.summaries || {}).some((s) =>
          s.toLowerCase().includes(q)
        );
        const inChecklist = (video.checklist || []).some((c) =>
          c.text.toLowerCase().includes(q)
        );
        const inNotes =
          (video.notes || '').toLowerCase().includes(q) ||
          (video.codeSnippet || '').toLowerCase().includes(q);

        return (
          inTitle ||
          inChannel ||
          inTags ||
          inSummaries ||
          inChecklist ||
          inNotes
        );
      }
      return true;
    });
  }, [
    videos,
    statusFilter,
    favoritesOnly,
    selectedTag,
    selectedFormatFilter,
    searchQuery,
  ]);

  const totalActionsStats = useMemo(() => {
    let total = 0;
    let done = 0;
    videos.forEach((v) => {
      (v.checklist || []).forEach((c) => {
        total++;
        if (c.completed) done++;
      });
    });
    return { total, done };
  }, [videos]);

  const saveVideoUpdate = useCallback(
    (updatedVideo: VideoEntry, debounceCloudMs = 0) => {
      setVideos((prev) =>
        prev.map((v) => (v.id === updatedVideo.id ? updatedVideo : v))
      );
      void syncVideoToCloud(updatedVideo, { debounceMs: debounceCloudMs });
    },
    []
  );

  const saveNewOrMergedVideo = useCallback(
    async (
      videoObj: VideoEntry,
      format: SummaryFormatId,
      toastMsg: string
    ) => {
      setVideos((prev) => {
        const exists = prev.some((v) => v.id === videoObj.id);
        return exists
          ? prev.map((v) => (v.id === videoObj.id ? videoObj : v))
          : [videoObj, ...prev];
      });
      await syncVideoToCloud(videoObj);
      setSelectedVideoId(videoObj.id);
      setActiveSummaryFormat(format);
      setRightPaneSection('summaries');
      setViewMode('theater');
      showToast(toastMsg);
    },
    [showToast]
  );

  const handleDeleteVideo = async (idToDelete: string) => {
    const remaining = videos.filter((v) => v.id !== idToDelete);
    setVideos(remaining);
    setDeleteConfirmVideoId(null);
    if (selectedVideoId === idToDelete) {
      setSelectedVideoId(remaining[0]?.id ?? '');
    }
    await deleteVideoFromCloud(idToDelete);
    showToast('Video removed from library');
  };

  const handleTimestampClick = (
    videoId: string,
    seconds: number,
    label: string
  ) => {
    const formattedLabel = label || formatSecondsToTimestamp(seconds);
    seekNonceRef.current += 1;
    setSeekRequest({
      videoId,
      seconds,
      nonce: seekNonceRef.current,
    });
    setLastClickedTimestamp(formattedLabel);
    if (viewMode !== 'theater') {
      setViewMode('theater');
    }
    showToast(`Jumped player to [${formattedLabel}]`);
  };

  const openGeneratorFresh = () => {
    setGeneratorModal((prev) => ({
      open: true,
      initialVideo: null,
      initialFormat: 'Actionable Advice',
      sessionKey: prev.sessionKey + 1,
    }));
  };

  const openGeneratorForVideo = (
    video: VideoEntry,
    preferredFormat?: string
  ) => {
    const fallbackFormat =
      (preferredFormat as SummaryFormatId | undefined) || 'Step-by-Step Guide';
    setGeneratorModal((prev) => ({
      open: true,
      initialVideo: video,
      initialFormat: fallbackFormat,
      sessionKey: prev.sessionKey + 1,
    }));
  };

  const handleExportJson = () => {
    const dataStr = JSON.stringify(videos, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `youtube-ai-summaries-backup-${new Date()
      .toISOString()
      .slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported library JSON backup!');
  };

  const handleImportVideos = async (
    imported: VideoEntry[],
    warnings: string[]
  ) => {
    setVideos(imported);
    if (imported.length > 0) {
      setSelectedVideoId(imported[0].id);
    }
    await syncAllVideosToCloud(imported);
    const suffix =
      warnings.length > 0 ? ` (${warnings.length} normalized)` : '';
    showToast(`Imported ${imported.length} videos into library!${suffix}`);
  };

  const handleResetToSeed = async () => {
    const seeded = resetLocalVideosToSeed();
    setVideos(seeded);
    setSelectedVideoId(seeded[0]?.id ?? '');
    setLastClickedTimestamp(null);
    await syncAllVideosToCloud(seeded);
    showToast('Restored default seed library');
  };

  const handleCopyMarkdown = (video: VideoEntry) => {
    navigator.clipboard.writeText(exportVideoToMarkdown(video));
    setCopiedId(video.id);
    showToast('Full summary & notes copied as Markdown!');
    setTimeout(() => {
      setCopiedId((prev) => (prev === video.id ? null : prev));
    }, 2000);
  };

  const videoPendingDelete = deleteConfirmVideoId
    ? videos.find((v) => v.id === deleteConfirmVideoId)
    : undefined;

  return (
    <div
      className={`min-h-screen transition-colors duration-200 ${
        isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
      }`}
    >
      {/* FLOATING TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-indigo-600 text-white text-sm font-medium shadow-xl shadow-indigo-600/30 border border-indigo-400/30">
          <Sparkles className="w-4 h-4 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      <Header
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
        searchQuery={searchQuery}
        onChangeSearchQuery={setSearchQuery}
        videosCount={videos.length}
        doneActionsCount={totalActionsStats.done}
        totalActionsCount={totalActionsStats.total}
        syncMode={syncMode}
        hasGeminiKey={Boolean(resolvedGemini.apiKey)}
        onOpenGenerator={openGeneratorFresh}
        onOpenBackup={() => setIsBackupModalOpen(true)}
        onOpenSettings={() => setIsSettingsModalOpen(true)}
      />

      <FilterBar
        isDark={isDark}
        statusFilter={statusFilter}
        onChangeStatusFilter={setStatusFilter}
        favoritesOnly={favoritesOnly}
        onToggleFavoritesOnly={() => setFavoritesOnly((prev) => !prev)}
        selectedFormatFilter={selectedFormatFilter}
        onChangeFormatFilter={setSelectedFormatFilter}
        allTags={allTags}
        selectedTag={selectedTag}
        onChangeSelectedTag={setSelectedTag}
      />

      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 py-6">
        {viewMode === 'grid' ? (
          <GridLibraryView
            isDark={isDark}
            videos={filteredVideos}
            onResetFilters={() => {
              setSearchQuery('');
              setStatusFilter('All');
              setFavoritesOnly(false);
              setSelectedTag('All');
              setSelectedFormatFilter('All');
            }}
            onOpenGeneratorFresh={openGeneratorFresh}
            onOpenVideo={(videoId, format) => {
              setSelectedVideoId(videoId);
              if (format) {
                setActiveSummaryFormat(format);
              }
              setLastClickedTimestamp(null);
              setViewMode('theater');
            }}
            onToggleFavorite={(video, e) => {
              e.stopPropagation();
              saveVideoUpdate({ ...video, favorite: !video.favorite });
            }}
            onAddFormatForVideo={(video) => openGeneratorForVideo(video)}
          />
        ) : (
          <TheaterWorkspace
            isDark={isDark}
            filteredVideos={filteredVideos}
            selectedVideo={selectedVideo}
            rightPaneSection={rightPaneSection}
            activeSummaryFormat={effectiveSummaryFormat}
            seekRequest={seekRequest}
            lastClickedTimestamp={lastClickedTimestamp}
            copiedVideoId={copiedId}
            onBackToGrid={() => setViewMode('grid')}
            onSelectVideo={(videoId) => {
              setSelectedVideoId(videoId);
              setLastClickedTimestamp(null);
            }}
            onChangeRightPaneSection={setRightPaneSection}
            onSelectSummaryFormat={setActiveSummaryFormat}
            onToggleFavorite={(video) =>
              saveVideoUpdate({ ...video, favorite: !video.favorite })
            }
            onUpdateStatus={(video, newStatus) => {
              saveVideoUpdate({ ...video, status: newStatus });
              showToast(`Status updated to "${newStatus}"`);
            }}
            onCopyMarkdown={handleCopyMarkdown}
            onRequestDeleteVideo={(videoId) => setDeleteConfirmVideoId(videoId)}
            onAddTag={(video, cleanTag) => {
              if (!(video.tags || []).includes(cleanTag)) {
                saveVideoUpdate({
                  ...video,
                  tags: [...(video.tags || []), cleanTag],
                });
              }
            }}
            onRemoveTag={(video, tagToRemove) =>
              saveVideoUpdate({
                ...video,
                tags: (video.tags || []).filter((t) => t !== tagToRemove),
              })
            }
            onOpenGeneratorForVideo={(video) => {
              const existingKeys = Object.keys(video.summaries || {});
              const preferred = existingKeys.includes('Step-by-Step Guide')
                ? existingKeys.includes('Key Takeaways')
                  ? 'Targeted Q&A'
                  : 'Key Takeaways'
                : 'Step-by-Step Guide';
              openGeneratorForVideo(video, preferred);
            }}
            onSaveSummaryEdit={(video, format, content) => {
              saveVideoUpdate({
                ...video,
                summaries: {
                  ...(video.summaries || {}),
                  [format]: content,
                },
              });
              showToast(`Saved edits to "${format}"`);
            }}
            onDeleteSummaryFormat={(video, format) => {
              const nextSummaries = { ...(video.summaries || {}) };
              delete nextSummaries[format];
              saveVideoUpdate({ ...video, summaries: nextSummaries });
              const remainingKeys = Object.keys(nextSummaries);
              if (remainingKeys.length > 0) {
                setActiveSummaryFormat(remainingKeys[0]);
              }
              showToast(`Removed "${format}" summary tab`);
            }}
            onToggleChecklistItem={(video, itemId) =>
              saveVideoUpdate({
                ...video,
                checklist: (video.checklist || []).map((item) =>
                  item.id === itemId
                    ? { ...item, completed: !item.completed }
                    : item
                ),
              })
            }
            onAddChecklistItem={(video, text) =>
              saveVideoUpdate({
                ...video,
                checklist: [
                  ...(video.checklist || []),
                  { id: `chk-${Date.now()}`, text, completed: false },
                ],
              })
            }
            onDeleteChecklistItem={(video, itemId) =>
              saveVideoUpdate({
                ...video,
                checklist: (video.checklist || []).filter(
                  (i) => i.id !== itemId
                ),
              })
            }
            onUpdateNotes={(video, notes) =>
              saveVideoUpdate({ ...video, notes }, 600)
            }
            onUpdateCodeSnippet={(video, codeSnippet) =>
              saveVideoUpdate({ ...video, codeSnippet }, 600)
            }
            onCopyCodeSnippet={(snippet) => {
              navigator.clipboard.writeText(snippet);
              showToast('Copied snippet to clipboard!');
            }}
            onTimestampClick={handleTimestampClick}
          />
        )}
      </main>

      {generatorModal.open && (
        <GeneratorModal
          key={generatorModal.sessionKey}
          isDark={isDark}
          videos={videos}
          initialVideo={generatorModal.initialVideo}
          initialFormat={generatorModal.initialFormat}
          hasGeminiKey={Boolean(resolvedGemini.apiKey)}
          activeModelName={resolvedGemini.model}
          geminiSettings={geminiSettings}
          onClose={() =>
            setGeneratorModal((prev) => ({ ...prev, open: false }))
          }
          onOpenSettings={() => setIsSettingsModalOpen(true)}
          onSaveVideo={saveNewOrMergedVideo}
          onNotify={showToast}
        />
      )}

      {isBackupModalOpen && (
        <BackupModal
          isDark={isDark}
          onClose={() => setIsBackupModalOpen(false)}
          onExportJson={handleExportJson}
          onImportVideos={handleImportVideos}
          onResetToSeed={handleResetToSeed}
        />
      )}

      {isSettingsModalOpen && (
        <SettingsModal
          isDark={isDark}
          settings={geminiSettings}
          onClose={() => setIsSettingsModalOpen(false)}
          onSave={(next) => {
            setGeminiSettings(next);
            saveGeminiSettings(next);
            showToast('Saved Gemini settings');
          }}
          onReset={() => {
            const cleared = clearGeminiSettings();
            setGeminiSettings(cleared);
            showToast('Reset Gemini overrides to .env defaults');
          }}
        />
      )}

      {deleteConfirmVideoId && (
        <DeleteConfirmModal
          isDark={isDark}
          videoTitle={videoPendingDelete?.title}
          onCancel={() => setDeleteConfirmVideoId(null)}
          onConfirm={() => void handleDeleteVideo(deleteConfirmVideoId)}
        />
      )}
    </div>
  );
}

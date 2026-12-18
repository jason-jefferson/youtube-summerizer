import type { LucideIcon } from 'lucide-react';

export type WatchStatus = 'To Watch' | 'In Progress' | 'Completed';

export type SummaryFormatId =
  | 'Actionable Advice'
  | 'Quick TL;DR'
  | 'Key Takeaways'
  | 'Timestamped Breakdown'
  | 'Step-by-Step Guide'
  | 'Targeted Q&A';

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface VideoEntry {
  id: string;
  videoId: string;
  url: string;
  title: string;
  channel: string;
  duration: string;
  addedAt: string;
  status: WatchStatus;
  favorite: boolean;
  tags: string[];
  summaries: Record<string, string>;
  checklist: ChecklistItem[];
  notes: string;
  codeSnippet: string;
}

export type ViewMode = 'grid' | 'theater';

export type RightPaneSection = 'summaries' | 'checklist' | 'scratchpad';

export type ThemeMode = 'dark' | 'light';

export type SyncMode = 'local' | 'cloud';

export interface GeminiSettings {
  apiKeyOverride: string;
  modelOverride: string;
}

export interface SummaryFormatConfig {
  id: SummaryFormatId;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
  color: string;
  description: string;
}

export interface GeneratedSummaryResult {
  summaryMarkdown: string;
  actionItems: string[];
  codeOrPromptSnippet: string;
  suggestedTags: string[];
}

export interface SeekRequest {
  videoId: string;
  seconds: number;
  nonce: number;
}

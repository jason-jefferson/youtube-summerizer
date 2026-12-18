import {
  BookOpen,
  Clock,
  HelpCircle,
  Layers,
  Sparkles,
  Zap,
} from 'lucide-react';
import type { SummaryFormatConfig, WatchStatus } from '../types/video';

export const WATCH_STATUSES: readonly WatchStatus[] = [
  'To Watch',
  'In Progress',
  'Completed',
] as const;

export const SUMMARY_FORMATS: SummaryFormatConfig[] = [
  {
    id: 'Actionable Advice',
    label: 'Actionable Advice',
    shortLabel: 'Actionable',
    icon: Zap,
    color: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
    description:
      'Concrete takeaways, frameworks, and next steps you can execute immediately.',
  },
  {
    id: 'Quick TL;DR',
    label: 'Quick TL;DR',
    shortLabel: 'TL;DR',
    icon: Sparkles,
    color: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30',
    description: 'High-level executive overview of the video in 60 seconds.',
  },
  {
    id: 'Key Takeaways',
    label: 'Key Takeaways',
    shortLabel: 'Takeaways',
    icon: BookOpen,
    color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
    description: 'Bulleted core concepts, mental models, and paradigm shifts.',
  },
  {
    id: 'Timestamped Breakdown',
    label: 'Timestamped Breakdown',
    shortLabel: 'Timestamps',
    icon: Clock,
    color: 'text-sky-400 bg-sky-500/10 border-sky-500/30',
    description:
      'Chronological chapter-by-chapter breakdown with clickable [MM:SS] markers.',
  },
  {
    id: 'Step-by-Step Guide',
    label: 'Step-by-Step Guide',
    shortLabel: 'Step-by-Step',
    icon: Layers,
    color: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
    description:
      'Sequential implementation workflow for technical tutorials and builds.',
  },
  {
    id: 'Targeted Q&A',
    label: 'Targeted Q&A',
    shortLabel: 'Custom Q&A',
    icon: HelpCircle,
    color: 'text-rose-400 bg-rose-500/10 border-rose-500/30',
    description:
      'Answers a specific question or extracts a custom angle you specify.',
  },
];

export function getStatusBadgeStyle(
  status: WatchStatus,
  isDark = true
): string {
  switch (status) {
    case 'Completed':
      return isDark
        ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
        : 'bg-emerald-50 text-emerald-700 border-emerald-300';
    case 'In Progress':
      return isDark
        ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
        : 'bg-amber-50 text-amber-700 border-amber-300';
    default:
      return isDark
        ? 'bg-sky-500/15 text-sky-400 border-sky-500/30'
        : 'bg-sky-50 text-sky-700 border-sky-300';
  }
}


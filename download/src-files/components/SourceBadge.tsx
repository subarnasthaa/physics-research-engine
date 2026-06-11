'use client';

import { Badge } from '@/components/ui/badge';
import type { PaperSource } from '@/types/paper';

interface SourceBadgeProps {
  source: PaperSource;
}

const sourceStyles: Record<
  PaperSource,
  string
> = {
  arXiv:
    'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
  INSPIRE:
    'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300',
  CORE:
    'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300',
  'NASA ADS':
    'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-300',
  CERN:
    'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
  DOAJ:
    'bg-teal-100 text-teal-800 dark:bg-teal-900/50 dark:text-teal-300',
  Unpaywall:
    'bg-neutral-100 text-neutral-700 dark:bg-neutral-800/50 dark:text-neutral-300',
};

export function SourceBadge({ source }: SourceBadgeProps) {
  return (
    <Badge
      variant="secondary"
      className={`border-0 text-[11px] font-medium px-1.5 py-0 ${sourceStyles[source] ?? sourceStyles.Unpaywall}`}
    >
      {source}
    </Badge>
  );
}
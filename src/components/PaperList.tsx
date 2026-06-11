'use client';

import { useEffect, useRef, useCallback } from 'react';
import { FileX2, AlertCircle, Loader2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PaperCard } from '@/components/PaperCard';
import type { Paper } from '@/types/paper';

type SortOption = 'relevance' | 'newest' | 'citations';

interface PaperListProps {
  papers: Paper[];
  isLoading: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
  totalResults: number;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
}

function PaperSkeleton() {
  return (
    <div className="rounded-xl border border-border/60 p-4 sm:p-5 space-y-3">
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-3.5 w-1/2" />
      <div className="flex gap-1.5">
        <Skeleton className="h-5 w-14 rounded-full" />
        <Skeleton className="h-5 w-10 rounded-full" />
        <Skeleton className="h-5 w-16 rounded-full" />
      </div>
      <div className="space-y-1.5">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-5/6" />
        <Skeleton className="h-3 w-2/3" />
      </div>
    </div>
  );
}

export function PaperList({
  papers,
  isLoading,
  hasMore,
  onLoadMore,
  totalResults,
  sortBy,
  onSortChange,
}: PaperListProps) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // Infinite scroll via IntersectionObserver
  const observerCallback = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      if (entries[0].isIntersecting && hasMore && !isLoading) {
        onLoadMore();
      }
    },
    [hasMore, isLoading, onLoadMore]
  );

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(observerCallback, {
      rootMargin: '400px',
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [observerCallback]);

  // Empty / first-load states
  if (!isLoading && papers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
        <FileX2 className="h-10 w-10 text-muted-foreground/50" />
        <p className="text-sm text-muted-foreground">No papers found.</p>
        <p className="text-xs text-muted-foreground/70">
          Try a different search term or browse categories.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Controls bar */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">
          Showing{' '}
          <span className="font-medium text-foreground">{papers.length}</span>
          {totalResults > 0 && (
            <> of <span className="font-medium text-foreground">{totalResults.toLocaleString()}</span></>
          )}{' '}
          results
        </p>

        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Sort by:</span>
          <Select value={sortBy} onValueChange={(v) => onSortChange(v as SortOption)}>
            <SelectTrigger className="h-8 w-[140px] text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="relevance">Relevance</SelectItem>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="citations">Most Cited</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Paper list */}
      <div className="space-y-3">
        {papers.map((paper) => (
          <PaperCard key={paper.id} paper={paper} />
        ))}
      </div>

      {/* Loading skeletons at bottom */}
      {isLoading && (
        <div className="space-y-3 pt-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <PaperSkeleton key={i} />
          ))}
        </div>
      )}

      {/* Sentinel for infinite scroll */}
      {hasMore && <div ref={sentinelRef} className="h-1" aria-hidden="true" />}

      {/* End of results indicator */}
      {!hasMore && papers.length > 0 && !isLoading && (
        <p className="py-6 text-center text-xs text-muted-foreground/60">
          End of results
        </p>
      )}
    </div>
  );
}
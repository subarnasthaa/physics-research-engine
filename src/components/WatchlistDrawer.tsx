'use client';

import { BookmarkCheck, ExternalLink, FileText, Download, Trash2, BookOpen } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useWatchlistStore } from '@/store/watchlist';
import type { Paper } from '@/types/paper';

interface WatchlistDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function WatchlistDrawer({ open, onOpenChange }: WatchlistDrawerProps) {
  const { papers, removePaper, clearAll } = useWatchlistStore();

  const handleRemove = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();
    removePaper(id);
  };

  const handleClearAll = () => {
    clearAll();
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-md">
        <SheetHeader className="pr-8">
          <SheetTitle className="flex items-center gap-2">
            <BookmarkCheck className="h-5 w-5 text-amber-500" />
            Watchlist
            {papers.length > 0 && (
              <Badge variant="secondary" className="ml-1 text-[11px]">
                {papers.length}
              </Badge>
            )}
          </SheetTitle>
          <SheetDescription>
            Papers you&apos;re tracking. Saved locally in your browser.
          </SheetDescription>
        </SheetHeader>

        {papers.length > 0 && (
          <div className="px-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">
                {papers.length} paper{papers.length !== 1 ? 's' : ''} saved
              </p>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearAll}
                className="h-6 gap-1 text-xs text-destructive hover:text-destructive px-2 cursor-pointer"
              >
                <Trash2 className="h-3 w-3" />
                Clear all
              </Button>
            </div>
            <Separator className="mt-2" />
          </div>
        )}

        <ScrollArea className="flex-1 px-4">
          {papers.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <BookOpen className="h-10 w-10 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">No papers in your watchlist</p>
              <p className="text-xs text-muted-foreground/70">
                Click the bookmark icon on any paper to add it here.
              </p>
            </div>
          ) : (
            <div className="space-y-3 py-2">
              {papers.map((paper) => (
                <WatchlistItem
                  key={paper.id}
                  paper={paper}
                  onRemove={handleRemove}
                />
              ))}
            </div>
          )}
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}

function WatchlistItem({
  paper,
  onRemove,
}: {
  paper: Paper;
  onRemove: (e: React.MouseEvent, id: string) => void;
}) {
  const authorStr =
    paper.authors.length > 3
      ? paper.authors.slice(0, 3).join(', ') + ', et al.'
      : paper.authors.join(', ');

  const downloadPdf = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!paper.pdfUrl) return;
    const link = document.createElement('a');
    link.href = `/api/download-pdf?url=${encodeURIComponent(paper.pdfUrl)}`;
    link.download = `${paper.title.replace(/[^a-zA-Z0-9]/g, '_').slice(0, 60)}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="group relative rounded-lg border border-border/60 p-3 transition-colors hover:bg-muted/30">
      {/* Remove button */}
      <Button
        variant="ghost"
        size="icon"
        onClick={(e) => onRemove(e, paper.id)}
        className="absolute top-2 right-2 h-6 w-6 opacity-0 transition-opacity group-hover:opacity-100 cursor-pointer"
        aria-label="Remove from watchlist"
      >
        <Trash2 className="h-3 w-3 text-muted-foreground hover:text-destructive" />
      </Button>

      {/* Title */}
      {paper.sourceUrl ? (
        <a
          href={paper.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-start gap-1 pr-6"
        >
          <h4 className="text-sm font-medium leading-snug text-foreground hover:text-primary transition-colors line-clamp-2">
            {paper.title}
          </h4>
          <ExternalLink className="mt-0.5 h-3 w-3 shrink-0 text-muted-foreground" />
        </a>
      ) : (
        <h4 className="text-sm font-medium leading-snug text-foreground line-clamp-2 pr-6">
          {paper.title}
        </h4>
      )}

      {/* Meta */}
      <p className="mt-1 text-[11px] text-muted-foreground">
        {authorStr}
      </p>

      <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
        {paper.year && (
          <Badge variant="secondary" className="text-[10px] px-1.5 py-0 font-normal">
            {paper.year}
          </Badge>
        )}
        {paper.source && (
          <Badge variant="outline" className="text-[10px] px-1.5 py-0 font-normal">
            {paper.source}
          </Badge>
        )}
      </div>

      {/* Actions */}
      {paper.pdfUrl && (
        <div className="mt-2 flex items-center gap-2">
          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-6 gap-1 text-[11px] border-green-600/30 text-green-700 hover:bg-green-50 dark:border-green-400/30 dark:text-green-400 dark:hover:bg-green-950/30 cursor-pointer"
          >
            <a href={paper.pdfUrl} target="_blank" rel="noopener noreferrer">
              <FileText className="h-3 w-3" />
              Open
            </a>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={downloadPdf}
            className="h-6 gap-1 text-[11px] cursor-pointer"
          >
            <Download className="h-3 w-3" />
            Download
          </Button>
        </div>
      )}
    </div>
  );
}

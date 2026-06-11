'use client';

import { useState } from 'react';
import { ExternalLink, FileText, Quote, Bookmark, BookmarkCheck, Download } from 'lucide-react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SourceBadge } from '@/components/SourceBadge';
import { useWatchlistStore } from '@/store/watchlist';
import type { Paper } from '@/types/paper';

interface PaperCardProps {
  paper: Paper;
}

const MAX_ABSTRACT = 300;

export function PaperCard({ paper }: PaperCardProps) {
  const [expanded, setExpanded] = useState(false);
  const { addPaper, removePaper, hasPaper } = useWatchlistStore();
  const isWatched = hasPaper(paper.id);

  const needsTruncate = paper.abstract.length > MAX_ABSTRACT;
  const displayAbstract =
    expanded || !needsTruncate
      ? paper.abstract
      : paper.abstract.slice(0, MAX_ABSTRACT).replace(/\s+\S*$/, '') + '…';

  const authorStr =
    paper.authors.length > 5
      ? paper.authors.slice(0, 5).join(', ') + ', et al.'
      : paper.authors.join(', ');

  const toggleWatch = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isWatched) {
      removePaper(paper.id);
    } else {
      addPaper(paper);
    }
  };

  const downloadPdf = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!paper.pdfUrl) return;
    // Use download proxy to force browser download
    const link = document.createElement('a');
    link.href = `/api/download-pdf?url=${encodeURIComponent(paper.pdfUrl)}`;
    link.download = `${paper.title.replace(/[^a-zA-Z0-9]/g, '_').slice(0, 60)}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      whileHover={{ y: -1 }}
    >
      <Card className="h-full border-border/60 transition-shadow hover:shadow-md">
        <CardContent className="flex flex-col gap-3 p-4 sm:p-5">
          {/* Title */}
          {paper.sourceUrl ? (
            <a
              href={paper.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group/title inline-flex items-start gap-1.5"
            >
              <h3 className="text-sm font-semibold leading-snug text-foreground group-hover/title:text-primary transition-colors sm:text-base">
                {paper.title}
              </h3>
              <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover/title:opacity-100" />
            </a>
          ) : (
            <h3 className="text-sm font-semibold leading-snug text-foreground sm:text-base">
              {paper.title}
            </h3>
          )}

          {/* Authors */}
          <p className="text-xs text-muted-foreground sm:text-sm">
            {authorStr || 'Unknown authors'}
          </p>

          {/* Badges row */}
          <div className="flex flex-wrap items-center gap-1.5">
            <SourceBadge source={paper.source} />
            {paper.year && (
              <Badge variant="secondary" className="text-[11px] px-1.5 py-0 font-normal">
                {paper.year}
              </Badge>
            )}
            {paper.citations != null && paper.citations > 0 && (
              <Badge variant="outline" className="gap-1 text-[11px] px-1.5 py-0 font-normal">
                <Quote className="h-2.5 w-2.5" />
                {paper.citations}
              </Badge>
            )}
            {paper.categories.slice(0, 3).map((cat) => (
              <Badge
                key={cat}
                variant="outline"
                className="text-[11px] px-1.5 py-0 font-normal text-muted-foreground"
              >
                {cat}
              </Badge>
            ))}
          </div>

          {/* Journal reference */}
          {paper.journalRef && (
            <p className="text-[11px] italic text-muted-foreground">{paper.journalRef}</p>
          )}

          {/* Abstract */}
          {paper.abstract && (
            <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
              {displayAbstract}
              {needsTruncate && (
                <button
                  onClick={(e) => { e.stopPropagation(); setExpanded(!expanded); }}
                  className="ml-1 font-medium text-primary hover:underline cursor-pointer"
                >
                  {expanded ? 'Show less' : 'Show more'}
                </button>
              )}
            </p>
          )}

          {/* Action buttons */}
          <div className="mt-auto pt-1 flex items-center gap-2 flex-wrap">
            {/* Watchlist toggle */}
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleWatch}
              className={`h-7 gap-1.5 text-xs px-2 cursor-pointer ${
                isWatched
                  ? 'text-amber-600 hover:text-amber-700 dark:text-amber-400 dark:hover:text-amber-300'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              aria-label={isWatched ? 'Remove from watchlist' : 'Add to watchlist'}
            >
              {isWatched ? (
                <>
                  <BookmarkCheck className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Watching</span>
                </>
              ) : (
                <>
                  <Bookmark className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Watch</span>
                </>
              )}
            </Button>

            {/* PDF buttons */}
            {paper.pdfUrl && (
              <>
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="h-7 gap-1.5 text-xs border-green-600/30 text-green-700 hover:bg-green-50 hover:text-green-800 dark:border-green-400/30 dark:text-green-400 dark:hover:bg-green-950/30 dark:hover:text-green-300 cursor-pointer"
                >
                  <a href={paper.pdfUrl} target="_blank" rel="noopener noreferrer">
                    <FileText className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Open</span> PDF
                  </a>
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={downloadPdf}
                  className="h-7 gap-1.5 text-xs cursor-pointer border-primary/30 text-primary hover:bg-primary/5"
                  aria-label="Download PDF"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Download</span>
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

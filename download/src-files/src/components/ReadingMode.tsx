'use client';

import { useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  X,
  Download,
  BookmarkPlus,
  Sparkles,
  ExternalLink,
  Quote,
  Calendar,
  Hash,
  BookOpen,
} from 'lucide-react';
import { AuthorProfile } from '@/components/AuthorProfile';
import { useWatchlistStore } from '@/store/watchlist';
import { useCollectionsStore } from '@/store/collections';
import type { Paper } from '@/types/paper';

const SOURCE_COLORS: Record<string, string> = {
  arXiv: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  INSPIRE: 'bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20',
  CORE: 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20',
  'NASA ADS': 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20',
  CERN: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20',
  DOAJ: 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20',
  Unpaywall: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
};

interface ReadingModeProps {
  paper: Paper;
  onClose: () => void;
  onAddToCollection?: (paper: Paper) => void;
}

export function ReadingMode({ paper, onClose, onAddToCollection }: ReadingModeProps) {
  const { addPaper, hasPaper } = useWatchlistStore();
  const { collections, addPaperToCollection } = useCollectionsStore();
  const isInWatchlist = hasPaper(paper.id);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    },
    [onClose]
  );

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [handleKeyDown]);

  function handleDownloadPdf() {
    if (paper.pdfUrl) {
      window.open(paper.pdfUrl, '_blank', 'noopener,noreferrer');
    }
  }

  function handleAddToWatchlist() {
    if (!isInWatchlist) {
      addPaper(paper);
    }
  }

  function handleAiSummarize() {
    window.dispatchEvent(
      new CustomEvent('ai-summarize', { detail: paper })
    );
  }

  const sourceColor = SOURCE_COLORS[paper.source] || 'bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/20';

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-50 bg-background"
      >
        {/* Top Action Bar */}
        <div className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className={sourceColor}>
                {paper.source}
              </Badge>
              {paper.year && (
                <span className="text-sm text-muted-foreground flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {paper.year}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              {paper.pdfUrl && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-1.5"
                  onClick={handleDownloadPdf}
                >
                  <Download className="h-4 w-4" />
                  <span className="hidden sm:inline">PDF</span>
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                className="gap-1.5"
                onClick={handleAddToWatchlist}
                disabled={isInWatchlist}
              >
                <BookmarkPlus className={`h-4 w-4 ${isInWatchlist ? 'fill-amber-500 text-amber-500' : ''}`} />
                <span className="hidden sm:inline">
                  {isInWatchlist ? 'Saved' : 'Watchlist'}
                </span>
              </Button>
              {onAddToCollection && collections.length > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="gap-1.5 hidden sm:flex"
                  onClick={() => onAddToCollection(paper)}
                >
                  <BookOpen className="h-4 w-4" />
                  Collection
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                className="gap-1.5"
                onClick={handleAiSummarize}
              >
                <Sparkles className="h-4 w-4" />
                <span className="hidden sm:inline">Summarize</span>
              </Button>
              <Separator orientation="vertical" className="h-6 mx-1" />
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={onClose}
                aria-label="Close reading mode"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Content */}
        <ScrollArea className="h-[calc(100vh-57px)]">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="max-w-3xl mx-auto px-4 sm:px-6 py-8"
          >
            {/* Title */}
            <h1 className="text-2xl sm:text-3xl font-bold leading-tight tracking-tight">
              {paper.title}
            </h1>

            {/* Authors */}
            <div className="mt-4 flex flex-wrap items-center gap-x-1.5 gap-y-1.5">
              {paper.authors.map((author, i) => (
                <span key={`${author}-${i}`} className="text-sm">
                  {i > 0 && <span className="text-muted-foreground mr-1.5">,</span>}
                  <AuthorProfile authorName={author}>
                    <span>{author}</span>
                  </AuthorProfile>
                </span>
              ))}
            </div>

            <Separator className="my-6" />

            {/* Abstract */}
            <section>
              <div className="flex items-center gap-2 mb-3">
                <Quote className="h-4 w-4 text-muted-foreground" />
                <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  Abstract
                </h2>
              </div>
              <p className="text-base leading-relaxed text-foreground/90 whitespace-pre-line">
                {paper.abstract}
              </p>
            </section>

            <Separator className="my-6" />

            {/* Metadata Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Categories */}
              {paper.categories.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                    Categories
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {paper.categories.map((cat) => (
                      <Badge key={cat} variant="secondary" className="font-mono text-xs">
                        {cat}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Journal Reference */}
              {paper.journalRef && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                    Journal Reference
                  </h3>
                  <p className="text-sm">{paper.journalRef}</p>
                </div>
              )}

              {/* DOI */}
              {paper.doi && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                    DOI
                  </h3>
                  <a
                    href={`https://doi.org/${paper.doi}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm flex items-center gap-1.5 hover:underline"
                  >
                    {paper.doi}
                    <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                  </a>
                </div>
              )}

              {/* Citation Count */}
              {paper.citations !== null && paper.citations !== undefined && (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                    Citations
                  </h3>
                  <div className="flex items-center gap-1.5 text-sm">
                    <Hash className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">{paper.citations}</span>
                    <span className="text-muted-foreground">citations</span>
                  </div>
                </div>
              )}
            </div>

            {/* Links */}
            <div className="mt-6 flex flex-wrap gap-2">
              {paper.sourceUrl && (
                <a href={paper.sourceUrl} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="sm" className="gap-1.5">
                    <ExternalLink className="h-3.5 w-3.5" />
                    View on {paper.source}
                  </Button>
                </a>
              )}
              {paper.pdfUrl && (
                <a href={paper.pdfUrl} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="sm" className="gap-1.5">
                    <Download className="h-3.5 w-3.5" />
                    Download PDF
                  </Button>
                </a>
              )}
            </div>
          </motion.div>
        </ScrollArea>
      </motion.div>
    </AnimatePresence>
  );
}
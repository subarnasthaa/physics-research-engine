'use client';

import { useState, useCallback } from 'react';
import type { Paper } from '@/types/paper';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  Sparkles,
  Copy,
  ChevronDown,
  Loader2,
  X,
  MessageSquare,
  Check,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface AISummary {
  summary: string;
  keyFindings: string[];
  difficultyLevel: 'beginner' | 'intermediate' | 'advanced';
}

interface AISummarizerProps {
  paper: Paper;
  onClose: () => void;
  onOpenChat?: () => void;
}

const difficultyConfig = {
  beginner: { label: 'Beginner', className: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' },
  intermediate: { label: 'Intermediate', className: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400' },
  advanced: { label: 'Advanced', className: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' },
};

export default function AISummarizer({ paper, onClose, onOpenChat }: AISummarizerProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [summary, setSummary] = useState<AISummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const fetchSummary = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          abstract: paper.abstract,
          title: paper.title,
          authors: paper.authors,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate summary. Please try again.');
      }

      const data = await response.json();
      setSummary(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [paper.abstract, paper.title, paper.authors]);

  const handleCopy = useCallback(async () => {
    if (!summary) return;

    const text = [
      `Summary of: ${paper.title}`,
      '',
      summary.summary,
      '',
      'Key Findings:',
      ...summary.keyFindings.map((f) => `  • ${f}`),
      '',
      `Difficulty: ${difficultyConfig[summary.difficultyLevel].label}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [summary, paper.title]);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.2 }}
        className="w-full"
      >
        <Collapsible open={isOpen} onOpenChange={setIsOpen}>
          <Card className="relative overflow-hidden border-l-4 border-l-primary">
            {/* Close button */}
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-3 right-3 h-7 w-7 rounded-full opacity-60 hover:opacity-100"
              onClick={onClose}
            >
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </Button>

            {/* Header / Trigger */}
            <CollapsibleTrigger asChild>
              <div className="flex items-center gap-3 p-4 cursor-pointer hover:bg-accent/50 transition-colors">
                <div className="flex items-center justify-center h-9 w-9 rounded-lg bg-primary/10 shrink-0">
                  <Sparkles className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm">AI Summary</h3>
                  <p className="text-xs text-muted-foreground truncate">
                    {summary ? 'Summary generated — click to expand/collapse' : 'Get an AI-powered summary of this paper'}
                  </p>
                </div>
                <ChevronDown
                  className={`h-4 w-4 text-muted-foreground shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                />
              </div>
            </CollapsibleTrigger>

            <CollapsibleContent>
              <div className="px-4 pb-4">
                <Separator className="mb-4" />

                {/* Action buttons when no summary */}
                {!summary && !isLoading && (
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Button onClick={fetchSummary} className="flex-1 gap-2">
                      <Sparkles className="h-4 w-4" />
                      Generate Summary
                    </Button>
                    {onOpenChat && (
                      <Button variant="outline" onClick={onOpenChat} className="flex-1 gap-2">
                        <MessageSquare className="h-4 w-4" />
                        Ask About This Paper
                      </Button>
                    )}
                  </div>
                )}

                {/* Loading skeleton */}
                {isLoading && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-4"
                  >
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Generating summary...
                    </div>
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-[90%]" />
                    <Skeleton className="h-4 w-[85%]" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-[70%]" />
                    <div className="pt-2 space-y-2">
                      <Skeleton className="h-3 w-24" />
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-4 w-[80%]" />
                      <Skeleton className="h-4 w-[75%]" />
                    </div>
                    <div className="pt-2">
                      <Skeleton className="h-6 w-24 rounded-full" />
                    </div>
                  </motion.div>
                )}

                {/* Error state */}
                {error && (
                  <div className="rounded-lg bg-destructive/10 border border-destructive/20 p-3 text-sm text-destructive">
                    <p>{error}</p>
                    <Button variant="outline" size="sm" onClick={fetchSummary} className="mt-2 gap-2">
                      <Loader2 className="h-3 w-3" />
                      Retry
                    </Button>
                  </div>
                )}

                {/* Summary content */}
                {summary && !isLoading && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-4"
                  >
                    {/* Difficulty badge */}
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-muted-foreground">Difficulty:</span>
                      <Badge
                        variant="outline"
                        className={difficultyConfig[summary.difficultyLevel].className}
                      >
                        {difficultyConfig[summary.difficultyLevel].label}
                      </Badge>
                    </div>

                    {/* Summary text */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold flex items-center gap-2">
                        <Sparkles className="h-3.5 w-3.5 text-primary" />
                        Summary
                      </h4>
                      <div className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                        {summary.summary}
                      </div>
                    </div>

                    <Separator />

                    {/* Key Findings */}
                    <div className="space-y-2">
                      <h4 className="text-sm font-semibold flex items-center gap-2">
                        <Sparkles className="h-3.5 w-3.5 text-primary" />
                        Key Findings
                      </h4>
                      <ul className="space-y-1.5">
                        {summary.keyFindings.map((finding, index) => (
                          <motion.li
                            key={index}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="flex items-start gap-2 text-sm text-muted-foreground"
                          >
                            <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                            {finding}
                          </motion.li>
                        ))}
                      </ul>
                    </div>

                    <Separator />

                    {/* Action buttons */}
                    <div className="flex flex-col sm:flex-row gap-2 pt-1">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleCopy}
                        className="flex-1 gap-2"
                      >
                        {copied ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy Summary
                          </>
                        )}
                      </Button>
                      {onOpenChat && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={onOpenChat}
                          className="flex-1 gap-2"
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                          Ask About This Paper
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={fetchSummary}
                        className="flex-1 gap-2"
                      >
                        <Loader2 className="h-3.5 w-3.5" />
                        Regenerate
                      </Button>
                    </div>
                  </motion.div>
                )}
              </div>
            </CollapsibleContent>
          </Card>
        </Collapsible>
      </motion.div>
    </AnimatePresence>
  );
}

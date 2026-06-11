'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Paper } from '@/types/paper';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Sparkles, ChevronDown, Loader2, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface AIRecommendationsProps {
  query: string;
  papers: Paper[];
  onSelectQuery: (query: string) => void;
}

interface RecommendationResult {
  recommendedQueries: string[];
  explanation: string;
}

export default function AIRecommendations({
  query,
  papers,
  onSelectQuery,
}: AIRecommendationsProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<RecommendationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchRecommendations = useCallback(async () => {
    if (!query.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/ai/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          papers: papers.slice(0, 10).map((p) => ({
            title: p.title,
            abstract: p.abstract.slice(0, 200),
            categories: p.categories,
          })),
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get recommendations.');
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [query, papers]);

  useEffect(() => {
    // Auto-fetch recommendations when query changes (debounced)
    if (query.trim().length > 2) {
      const timer = setTimeout(fetchRecommendations, 800);
      return () => clearTimeout(timer);
    }
  }, [query, fetchRecommendations]);

  return (
    <Card className="overflow-hidden">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <div className="flex items-center gap-3 p-4 cursor-pointer hover:bg-accent/50 transition-colors">
            <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-primary/10 shrink-0">
              <Sparkles className="h-4 w-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold">AI Recommendations</h3>
              <p className="text-xs text-muted-foreground truncate">
                {result
                  ? `${result.recommendedQueries.length} suggestions available`
                  : 'Get smart search suggestions'}
              </p>
            </div>
            <ChevronDown
              className={`h-4 w-4 text-muted-foreground shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
            />
          </div>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <div className="px-4 pb-4 space-y-3">
            {/* Loading skeleton */}
            {isLoading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-2.5"
              >
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Analyzing results...
                </div>
                <Skeleton className="h-8 w-48 rounded-full" />
                <Skeleton className="h-8 w-56 rounded-full" />
                <Skeleton className="h-8 w-40 rounded-full" />
                <Skeleton className="h-4 w-full mt-2" />
                <Skeleton className="h-4 w-[80%]" />
              </motion.div>
            )}

            {/* Error */}
            {error && (
              <div className="rounded-lg bg-destructive/10 border border-destructive/20 p-3 text-xs text-destructive">
                <p>{error}</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={fetchRecommendations}
                  className="mt-2 gap-1.5 h-7 text-xs"
                >
                  <RefreshCw className="h-3 w-3" />
                  Retry
                </Button>
              </div>
            )}

            {/* Recommendations */}
            {result && !isLoading && (
              <AnimatePresence>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-3"
                >
                  {/* Recommended query chips */}
                  <div className="flex flex-wrap gap-2">
                    {result.recommendedQueries.map((rec, index) => (
                      <motion.button
                        key={rec}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.08 }}
                        onClick={() => onSelectQuery(rec)}
                        className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all hover:bg-accent hover:border-primary/40 hover:text-primary cursor-pointer"
                      >
                        <Sparkles className="h-3 w-3 text-primary/60" />
                        {rec}
                      </motion.button>
                    ))}
                  </div>

                  {/* Explanation */}
                  {result.explanation && (
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {result.explanation}
                    </p>
                  )}

                  {/* Refresh button */}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={fetchRecommendations}
                    className="gap-1.5 text-xs h-7 w-full"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Get New Suggestions
                  </Button>
                </motion.div>
              </AnimatePresence>
            )}

            {/* Empty state */}
            {!result && !isLoading && !error && query.trim().length <= 2 && (
              <p className="text-xs text-muted-foreground text-center py-4">
                Type a search query to get AI recommendations
              </p>
            )}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}

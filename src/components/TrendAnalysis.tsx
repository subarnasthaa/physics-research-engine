'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  ChevronDown,
  Loader2,
  RefreshCw,
  BarChart3,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface TrendAnalysisProps {
  query: string;
  category?: string;
}

interface Trend {
  name: string;
  direction: 'rising' | 'stable' | 'declining';
  description: string;
}

interface TrendResult {
  trends: Trend[];
  summary: string;
}

const directionConfig = {
  rising: {
    icon: TrendingUp,
    color: 'text-green-600 dark:text-green-400',
    bg: 'bg-green-50 dark:bg-green-950/30',
    border: 'border-green-200 dark:border-green-800',
    label: 'Rising',
  },
  stable: {
    icon: Minus,
    color: 'text-gray-500 dark:text-gray-400',
    bg: 'bg-gray-50 dark:bg-gray-900/30',
    border: 'border-gray-200 dark:border-gray-700',
    label: 'Stable',
  },
  declining: {
    icon: TrendingDown,
    color: 'text-red-600 dark:text-red-400',
    bg: 'bg-red-50 dark:bg-red-950/30',
    border: 'border-red-200 dark:border-red-800',
    label: 'Declining',
  },
};

export default function TrendAnalysis({ query, category }: TrendAnalysisProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<TrendResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchTrends = useCallback(async () => {
    if (!query.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({ query });
      if (category) params.append('category', category);

      const response = await fetch(`/api/ai/trends?${params}`);

      if (!response.ok) {
        throw new Error('Failed to load trend analysis.');
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [query, category]);

  // Fetch trends when the collapsible is opened
  useEffect(() => {
    if (isOpen && !result && !isLoading && query.trim().length > 2) {
      fetchTrends();
    }
  }, [isOpen, query, result, isLoading, fetchTrends]);

  return (
    <Card className="overflow-hidden">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <div className="flex items-center gap-3 p-4 cursor-pointer hover:bg-accent/50 transition-colors">
            <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-primary/10 shrink-0">
              <BarChart3 className="h-4 w-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold">Trend Analysis</h3>
              <p className="text-xs text-muted-foreground truncate">
                {result
                  ? `${result.trends.length} trends analyzed`
                  : 'Explore trending research topics'}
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
                className="space-y-3"
              >
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  Analyzing trends...
                </div>
                {[0, 1, 2].map((i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-lg border">
                    <Skeleton className="h-8 w-8 rounded-full shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <Skeleton className="h-3.5 w-32" />
                      <Skeleton className="h-3 w-full" />
                    </div>
                  </div>
                ))}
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
                  onClick={fetchTrends}
                  className="mt-2 gap-1.5 h-7 text-xs"
                >
                  <RefreshCw className="h-3 w-3" />
                  Retry
                </Button>
              </div>
            )}

            {/* Trend results */}
            {result && !isLoading && (
              <AnimatePresence>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-2.5"
                >
                  {/* Trend cards */}
                  {result.trends.map((trend, index) => {
                    const config = directionConfig[trend.direction];
                    const DirectionIcon = config.icon;

                    return (
                      <motion.div
                        key={trend.name}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.12, duration: 0.3 }}
                        className={`flex items-start gap-3 p-3 rounded-lg border ${config.border} ${config.bg} transition-colors`}
                      >
                        <div
                          className={`flex items-center justify-center h-8 w-8 rounded-full shrink-0 ${config.bg} border ${config.border}`}
                        >
                          <DirectionIcon className={`h-4 w-4 ${config.color}`} />
                        </div>
                        <div className="flex-1 min-w-0 space-y-0.5">
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-medium truncate">{trend.name}</h4>
                            <span
                              className={`text-[10px] font-semibold uppercase tracking-wider ${config.color}`}
                            >
                              {config.label}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                            {trend.description}
                          </p>
                        </div>
                      </motion.div>
                    );
                  })}

                  {/* Summary */}
                  {result.summary && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: result.trends.length * 0.12 + 0.1 }}
                      className="mt-3 p-3 rounded-lg bg-muted/50 border"
                    >
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <BarChart3 className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs font-semibold">Overall Summary</span>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {result.summary}
                      </p>
                    </motion.div>
                  )}

                  {/* Refresh */}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={fetchTrends}
                    className="gap-1.5 text-xs h-7 w-full"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Refresh Trends
                  </Button>
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}

'use client';

import { useState, useCallback } from 'react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { SearchBar } from '@/components/SearchBar';
import { CategoryCards } from '@/components/CategoryCards';
import { PaperList } from '@/components/PaperList';
import { WatchlistDrawer } from '@/components/WatchlistDrawer';
import { getCategoryById } from '@/lib/categories';
import { POPULAR_SEARCHES } from '@/lib/search-utils';
import type { Paper, ViewMode } from '@/types/paper';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, BookOpen, Loader2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Home() {
  const [view, setView] = useState<ViewMode>('home');
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [papers, setPapers] = useState<Paper[]>([]);
  const [totalResults, setTotalResults] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'relevance' | 'newest' | 'citations'>('relevance');
  const [currentPage, setCurrentPage] = useState(0);
  const [hasSearched, setHasSearched] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [watchlistOpen, setWatchlistOpen] = useState(false);

  const buildSearchParams = useCallback((
    searchQuery: string,
    start: number,
    max: number,
    sort: string,
    catId?: string | null,
  ): URLSearchParams => {
    const params = new URLSearchParams({
      q: searchQuery,
      start: String(start),
      max: String(max),
      sort,
    });
    if (catId) {
      const cat = getCategoryById(catId);
      if (cat) params.set('category', cat.arXivCategories[0]);
    }
    return params;
  }, []);

  const getEffectiveQuery = useCallback((): string => {
    if (query) return query;
    if (categoryId) {
      const cat = getCategoryById(categoryId);
      return cat?.inspireQuery || '';
    }
    return '';
  }, [query, categoryId]);

  const handleSearch = useCallback(async (searchQuery: string) => {
    setQuery(searchQuery);
    setView('search');
    setCategoryId(null);
    setHasSearched(true);
    setIsLoading(true);
    setError(null);
    setPapers([]);
    setCurrentPage(0);

    try {
      const params = buildSearchParams(searchQuery, 0, 20, sortBy);
      const res = await fetch(`/api/search?${params}`);
      if (!res.ok) throw new Error(`Search failed (${res.status})`);
      const data = await res.json();
      setPapers(data.papers || []);
      setTotalResults(data.totalResults || 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [sortBy, buildSearchParams]);

  const handleCategorySelect = useCallback(async (catId: string) => {
    const cat = getCategoryById(catId);
    if (!cat) return;

    setCategoryId(catId);
    setView('category');
    setQuery(cat.name);
    setHasSearched(true);
    setIsLoading(true);
    setError(null);
    setPapers([]);
    setCurrentPage(0);

    try {
      const params = buildSearchParams(cat.inspireQuery, 0, 20, 'newest', catId);
      const res = await fetch(`/api/search?${params}`);
      if (!res.ok) throw new Error(`Failed to load papers for ${cat.name}`);
      const data = await res.json();
      setPapers(data.papers || []);
      setTotalResults(data.totalResults || 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load category papers.');
    } finally {
      setIsLoading(false);
    }
  }, [buildSearchParams]);

  const handleLoadMore = useCallback(async () => {
    if (isLoading) return;
    const nextPage = currentPage + 1;
    const start = nextPage * 20;
    setIsLoading(true);

    try {
      const params = buildSearchParams(getEffectiveQuery(), start, 20, sortBy, categoryId);
      const res = await fetch(`/api/search?${params}`);
      if (res.ok) {
        const data = await res.json();
        setPapers((prev) => {
          const existingIds = new Set(prev.map((p) => p.id));
          const newPapers = (data.papers || []).filter((p: Paper) => !existingIds.has(p.id));
          return [...prev, ...newPapers];
        });
        setTotalResults(data.totalResults || totalResults);
        setCurrentPage(nextPage);
      } else {
        setError('Failed to load more results. Please try again.');
      }
    } catch {
      setError('Network error while loading more results.');
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, currentPage, getEffectiveQuery, sortBy, categoryId, totalResults, buildSearchParams]);

  const handleSortChange = useCallback(async (newSort: 'relevance' | 'newest' | 'citations') => {
    setSortBy(newSort);
    if (!hasSearched) return;
    setIsLoading(true);
    setError(null);
    setCurrentPage(0);

    try {
      const params = buildSearchParams(getEffectiveQuery(), 0, 20, newSort, categoryId);
      const res = await fetch(`/api/search?${params}`);
      if (res.ok) {
        const data = await res.json();
        setPapers(data.papers || []);
        setTotalResults(data.totalResults || 0);
      }
    } catch {
      // Keep current results on sort failure
    } finally {
      setIsLoading(false);
    }
  }, [hasSearched, getEffectiveQuery, categoryId, buildSearchParams]);

  // ─── Sync: fetch latest papers ──────────────────────────────────────────
  const handleSync = useCallback(async () => {
    setIsSyncing(true);
    setError(null);

    try {
      const catParam = categoryId ? `&category=${getCategoryById(categoryId)?.arXivCategories[0] || ''}` : '';
      const res = await fetch(`/api/latest?max=20${catParam}`);
      if (!res.ok) throw new Error(`Sync failed (${res.status})`);
      const data = await res.json();

      if (data.papers && data.papers.length > 0) {
        setPapers(data.papers);
        setTotalResults(data.totalResults || data.papers.length);
        setHasSearched(true);
        setView(view === 'home' ? 'search' : view);
        setQuery('Latest Submissions');
        setCurrentPage(0);
      } else {
        setError('No new papers found. Try again later.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sync failed. Please try again.');
    } finally {
      setIsSyncing(false);
    }
  }, [categoryId, view]);

  const handleReset = useCallback(() => {
    setView('home');
    setQuery('');
    setCategoryId(null);
    setPapers([]);
    setTotalResults(0);
    setError(null);
    setIsLoading(false);
    setHasSearched(false);
    setCurrentPage(0);
  }, []);

  const handlePopularSearch = useCallback((term: string) => {
    handleSearch(term);
  }, [handleSearch]);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Header
        onReset={handleReset}
        onSync={handleSync}
        isSyncing={isSyncing}
        onOpenWatchlist={() => setWatchlistOpen(true)}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          {/* HOME VIEW */}
          {view === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
              className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12"
            >
              {/* Hero Section */}
              <div className="mb-10 text-center">
                <motion.h2
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1, duration: 0.4 }}
                  className="mb-2 text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl"
                >
                  Free Physics Research Engine
                </motion.h2>
                <motion.p
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.4 }}
                  className="mb-8 text-sm text-muted-foreground sm:text-base"
                >
                  Search millions of physics papers from arXiv, INSPIRE-HEP, and CORE — completely free
                </motion.p>

                {/* Search Bar (hero size) */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3, duration: 0.4 }}
                  className="mb-6"
                >
                  <SearchBar
                    onSearch={handleSearch}
                    isLoading={isLoading}
                  />
                </motion.div>

                {/* Sync latest papers CTA */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.35, duration: 0.4 }}
                  className="mb-6"
                >
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSync}
                    disabled={isSyncing}
                    className="gap-1.5 text-xs cursor-pointer"
                  >
                    <Sparkles className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                    {isSyncing ? 'Fetching latest...' : 'Browse latest submissions'}
                  </Button>
                </motion.div>

                {/* Popular Searches */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5, duration: 0.4 }}
                  className="flex flex-wrap items-center justify-center gap-2"
                >
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <TrendingUp className="h-3 w-3" />
                    Popular:
                  </span>
                  {POPULAR_SEARCHES.map((term) => (
                    <Button
                      key={term}
                      variant="outline"
                      size="sm"
                      className="h-7 rounded-full text-xs font-normal px-3 cursor-pointer"
                      onClick={() => handlePopularSearch(term)}
                    >
                      {term}
                    </Button>
                  ))}
                </motion.div>
              </div>

              {/* Category Section */}
              <div className="mb-4">
                <div className="mb-4 flex items-center gap-2">
                  <BookOpen className="h-4.5 w-4.5 text-muted-foreground" />
                  <h3 className="text-base font-semibold sm:text-lg">Browse by Category</h3>
                </div>
                <CategoryCards onCategorySelect={handleCategorySelect} />
              </div>

              {/* Info Section */}
              <div className="mt-8 rounded-xl border border-border/60 bg-muted/30 p-5 sm:p-6">
                <h3 className="mb-3 text-sm font-semibold">About this Engine</h3>
                <div className="grid gap-3 text-xs text-muted-foreground sm:grid-cols-3 sm:text-sm">
                  <div>
                    <span className="font-medium text-foreground">🔬 Free &amp; Open Access</span>
                    <p className="mt-1">Search across millions of papers without paywalls or login. All sources are legally accessible.</p>
                  </div>
                  <div>
                    <span className="font-medium text-foreground">⚡ Multi-Source Search</span>
                    <p className="mt-1">Aggregates results from arXiv, INSPIRE-HEP, and CORE with deduplication and smart ranking.</p>
                  </div>
                  <div>
                    <span className="font-medium text-foreground">📄 Direct PDF Access</span>
                    <p className="mt-1">Open or download papers directly. Bookmark papers to your watchlist for later reading.</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* SEARCH / CATEGORY VIEW */}
          {(view === 'search' || view === 'category') && (
            <motion.div
              key={view === 'search' ? 'search' : `category-${categoryId}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
              className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8"
            >
              {/* Compact Search Bar */}
              <div className="mb-6">
                <SearchBar
                  onSearch={handleSearch}
                  initialQuery={query === 'Latest Submissions' ? '' : query}
                  isLoading={isLoading}
                />
              </div>

              {/* Category header */}
              {view === 'category' && categoryId && (
                <div className="mb-4">
                  {(() => {
                    const cat = getCategoryById(categoryId);
                    if (!cat) return null;
                    return (
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{cat.icon}</span>
                        <h2 className="text-lg font-semibold">{cat.name}</h2>
                      </div>
                    );
                  })()}
                </div>
              )}

              {/* Search header */}
              {view === 'search' && query && (
                <div className="mb-2">
                  <p className="text-sm text-muted-foreground">
                    Results for <span className="font-medium text-foreground">&ldquo;{query}&rdquo;</span>
                  </p>
                </div>
              )}

              {/* Error */}
              {error && (
                <div className="mb-4 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
                  {error}
                </div>
              )}

              {/* Results */}
              {isLoading && papers.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 gap-3">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    {view === 'category' ? 'Loading papers for this category...' : 'Searching across arXiv, INSPIRE-HEP & CORE...'}
                  </p>
                </div>
              ) : (
                <PaperList
                  papers={papers}
                  isLoading={isLoading}
                  hasMore={papers.length < totalResults}
                  onLoadMore={handleLoadMore}
                  totalResults={totalResults}
                  sortBy={sortBy}
                  onSortChange={handleSortChange}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer />

      {/* Watchlist Drawer */}
      <WatchlistDrawer
        open={watchlistOpen}
        onOpenChange={setWatchlistOpen}
      />
    </div>
  );
}

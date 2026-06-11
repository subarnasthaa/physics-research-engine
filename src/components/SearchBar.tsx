'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Search, X, Loader2, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import type { SearchSuggestion } from '@/types/paper';

interface SearchBarProps {
  onSearch: (query: string) => void;
  initialQuery?: string;
  isLoading?: boolean;
}

export function SearchBar({
  onSearch,
  initialQuery = '',
  isLoading = false,
}: SearchBarProps) {
  const [query, setQuery] = useState(initialQuery);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState(-1);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Fetch suggestions (only called from debounce timeout, not synchronously)
  const fetchSuggestions = useCallback(async (q: string) => {
    try {
      const res = await fetch(`/api/suggestions?q=${encodeURIComponent(q)}`);
      if (res.ok) {
        const data = await res.json();
        // API returns { suggestions: string[] } — convert to SearchSuggestion objects
        const rawSuggestions: string[] = Array.isArray(data.suggestions)
          ? data.suggestions
          : Array.isArray(data) ? data : [];
        const mapped: SearchSuggestion[] = rawSuggestions.map((s) => ({
          query: s,
          type: 'expansion' as const,
        }));
        setSuggestions(mapped);
        setHighlightIdx(-1);
      }
    } catch {
      setSuggestions([]);
    }
  }, []);

  // Debounce effect — only sets a timeout, never calls setState synchronously
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (query.trim().length < 2) {
      return;
    }

    debounceRef.current = setTimeout(() => {
      fetchSuggestions(query);
      setShowSuggestions(true);
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, fetchSuggestions]);

  // Close suggestions on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
        setHighlightIdx(-1);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Derive whether suggestions should be visible
  const canShowSuggestions = showSuggestions && query.trim().length >= 2 && suggestions.length > 0;

  const handleSearch = useCallback(() => {
    const trimmed = query.trim();
    if (!trimmed) return;
    setShowSuggestions(false);
    setHighlightIdx(-1);
    onSearch(trimmed);
  }, [query, onSearch]);

  const handleSuggestionClick = (suggestion: SearchSuggestion) => {
    setQuery(suggestion.query);
    setShowSuggestions(false);
    setHighlightIdx(-1);
    onSearch(suggestion.query);
  };

  const handleClear = () => {
    setQuery('');
    setSuggestions([]);
    setShowSuggestions(false);
    setHighlightIdx(-1);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (highlightIdx >= 0 && suggestions[highlightIdx]) {
        handleSuggestionClick(suggestions[highlightIdx]);
      } else {
        handleSearch();
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightIdx((prev) => prev < suggestions.length - 1 ? prev + 1 : 0);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIdx((prev) => prev > 0 ? prev - 1 : suggestions.length - 1);
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
      setHighlightIdx(-1);
      inputRef.current?.blur();
    }
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl mx-auto">
      <motion.div
        className="relative flex items-center gap-2 rounded-xl border border-border bg-background shadow-sm focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/20 transition-all"
        layout
      >
        <Search className="ml-3.5 h-4.5 w-4.5 shrink-0 text-muted-foreground" />

        <Input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            if (suggestions.length > 0 && e.target.value.trim().length >= 2) setShowSuggestions(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search physics papers, topics, authors…"
          className="h-12 border-0 bg-transparent px-2 text-sm shadow-none focus-visible:ring-0 sm:h-14 sm:text-base"
          aria-label="Search query"
          aria-autocomplete="list"
          aria-expanded={canShowSuggestions}
          aria-activedescendant={highlightIdx >= 0 ? `suggestion-${highlightIdx}` : undefined}
          role="combobox"
        />

        {query && (
          <Button
            variant="ghost"
            size="icon"
            onClick={handleClear}
            className="h-8 w-8 shrink-0 rounded-full text-muted-foreground hover:text-foreground cursor-pointer"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" />
          </Button>
        )}

        <Button
          onClick={handleSearch}
          disabled={isLoading || !query.trim()}
          className="mr-1.5 h-9 shrink-0 rounded-lg px-4 cursor-pointer"
          aria-label="Search"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Search className="h-4 w-4" />
          )}
          <span className="ml-1.5 hidden sm:inline text-sm">Search</span>
        </Button>
      </motion.div>

      {/* Suggestions dropdown */}
      <AnimatePresence>
        {canShowSuggestions && (
          <motion.div
            initial={{ opacity: 0, y: -4, scaleY: 0.95 }}
            animate={{ opacity: 1, y: 0, scaleY: 1 }}
            exit={{ opacity: 0, y: -4, scaleY: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full z-50 mt-1.5 w-full origin-top overflow-hidden rounded-lg border border-border bg-popover shadow-lg"
            role="listbox"
          >
            <div className="max-h-64 overflow-y-auto p-1.5">
              {suggestions.map((suggestion, idx) => (
                <button
                  key={`${suggestion.query}-${idx}`}
                  id={`suggestion-${idx}`}
                  onClick={() => handleSuggestionClick(suggestion)}
                  onMouseEnter={() => setHighlightIdx(idx)}
                  className={`flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm transition-colors cursor-pointer ${
                    idx === highlightIdx ? 'bg-accent text-accent-foreground' : 'hover:bg-accent'
                  }`}
                  role="option"
                  aria-selected={idx === highlightIdx}
                >
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  <span className="flex-1 truncate">{suggestion.query}</span>
                  {suggestion.type && (
                    <span className="shrink-0 text-[11px] capitalize text-muted-foreground">
                      {suggestion.type}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

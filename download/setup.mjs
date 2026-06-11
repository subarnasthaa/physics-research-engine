#!/usr/bin/env node
// ═══════════════════════════════════════════════════════════════════════════════
// PHYSICS RESEARCH ENGINE — ONE-COMMAND SETUP
// ═══════════════════════════════════════════════════════════════════════════════
// PREREQUISITES (you already did):
//   1. create-next-app physics-research-engine
//   2. npm install zustand framer-motion next-themes lucide-react
//   3. npx shadcn@latest init  (Radix + Nova)
//   4. npx shadcn@latest add button card badge separator scroll-area tabs sheet tooltip input select skeleton
//
// USAGE:  cd physics-research-engine   →   node setup.mjs
// ═══════════════════════════════════════════════════════════════════════════════

import { writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const CWD = process.cwd();
const ROOT = fileURLToPath(new URL('.', import.meta.url));
let count = 0;

function w(rel, content) {
  const p = join(CWD, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, content, 'utf8');
  count++;
}

// ─── 1. next.config.ts ────────────────────────────────────────────────────────
w('next.config.ts', `import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // For GitHub Pages: uncomment these 2 lines before npm run build
  // output: "export",
  // basePath: "/physics-research-engine",
  typescript: { ignoreBuildErrors: true },
  reactStrictMode: false,
};

export default nextConfig;
`);

// ─── 2. src/types/paper.ts ───────────────────────────────────────────────────
w('src/types/paper.ts', `export type PaperSource = 'arXiv' | 'INSPIRE' | 'CORE' | 'NASA ADS' | 'CERN' | 'DOAJ' | 'Unpaywall';

export interface Paper {
  id: string;
  title: string;
  authors: string[];
  year: number | null;
  abstract: string;
  pdfUrl: string | null;
  source: PaperSource;
  sourceUrl: string | null;
  doi: string | null;
  citations: number | null;
  categories: string[];
  publishedDate: string | null;
  updatedDate: string | null;
  journalRef: string | null;
}

export interface SearchParams {
  query: string;
  start?: number;
  maxResults?: number;
  sortBy?: 'relevance' | 'newest' | 'citations';
  category?: string;
  sources?: PaperSource[];
}

export interface SearchResult {
  papers: Paper[];
  totalResults: number;
  query: string;
  sources: PaperSource[];
  time: number;
}

export interface CategoryInfo {
  id: string;
  name: string;
  description: string;
  icon: string;
  arXivCategories: string[];
  inspireQuery: string;
  color: string;
}

export interface SearchSuggestion {
  query: string;
  type: 'expansion' | 'popular' | 'recent';
  count?: number;
}

export type ViewMode = 'home' | 'search' | 'category';
`);

// ─── 3. src/lib/categories.ts ────────────────────────────────────────────────
w('src/lib/categories.ts', `import { CategoryInfo } from '@/types/paper';

export const categories: CategoryInfo[] = [
  { id: 'quantum-field-theory', name: 'Quantum Field Theory', description: 'Fundamental framework combining quantum mechanics and special relativity', icon: '\u269B\uFE0F', arXivCategories: ['hep-th', 'quant-ph'], inspireQuery: 'quantum field theory', color: 'from-purple-500/20 to-violet-500/20' },
  { id: 'quantum-mechanics', name: 'Quantum Mechanics', description: 'Foundations of quantum physics, wave functions, and measurements', icon: '\uD83C\uDF00', arXivCategories: ['quant-ph'], inspireQuery: 'quantum mechanics', color: 'from-cyan-500/20 to-teal-500/20' },
  { id: 'condensed-matter', name: 'Condensed Matter Physics', description: 'Study of matter in its solid and liquid phases', icon: '\uD83D\uDD2C', arXivCategories: ['cond-mat'], inspireQuery: 'condensed matter', color: 'from-amber-500/20 to-orange-500/20' },
  { id: 'astrophysics-cosmology', name: 'Astrophysics & Cosmology', description: 'Physics of celestial objects, universe origin and evolution', icon: '\uD83C\uDF0C', arXivCategories: ['astro-ph'], inspireQuery: 'astrophysics cosmology', color: 'from-indigo-500/20 to-blue-500/20' },
  { id: 'particle-physics', name: 'Particle Physics', description: 'Study of fundamental particles and their interactions', icon: '\uD83D\uDCA5', arXivCategories: ['hep-ph', 'hep-ex'], inspireQuery: 'particle physics', color: 'from-rose-500/20 to-pink-500/20' },
  { id: 'nuclear-physics', name: 'Nuclear Physics', description: 'Structure and behavior of atomic nuclei', icon: '\u2622\uFE0F', arXivCategories: ['nucl-th', 'nucl-ex'], inspireQuery: 'nuclear physics', color: 'from-green-500/20 to-emerald-500/20' },
  { id: 'plasma-physics', name: 'Plasma Physics', description: 'Study of ionized gases and plasma phenomena', icon: '\u26A1', arXivCategories: ['physics.plasm-ph'], inspireQuery: 'plasma physics', color: 'from-yellow-500/20 to-lime-500/20' },
  { id: 'statistical-physics', name: 'Statistical Physics', description: 'Statistical methods applied to physical systems', icon: '\uD83D\uDCCA', arXivCategories: ['cond-mat.stat-mech', 'physics.stat-mech'], inspireQuery: 'statistical physics', color: 'from-sky-500/20 to-blue-500/20' },
  { id: 'nanotechnology', name: 'Nanotechnology', description: 'Manipulation of matter at atomic and molecular scales', icon: '\uD83E\uDDEA', arXivCategories: ['cond-mat.mes-hall', 'cond-mat.mtrl-sci'], inspireQuery: 'nanotechnology', color: 'from-fuchsia-500/20 to-purple-500/20' },
  { id: 'general-relativity', name: 'General Relativity', description: "Einstein's theory of gravity and spacetime curvature", icon: '\uD83D\uDD73\uFE0F', arXivCategories: ['gr-qc', 'hep-th'], inspireQuery: 'general relativity', color: 'from-stone-500/20 to-neutral-500/20' },
  { id: 'computational-physics', name: 'Computational Physics', description: 'Numerical methods and simulations in physics', icon: '\uD83D\uDDBB', arXivCategories: ['physics.comp-ph'], inspireQuery: 'computational physics', color: 'from-teal-500/20 to-cyan-500/20' },
  { id: 'biomedical-physics', name: 'Biomedical Physics', description: 'Physics applications in medicine and biology', icon: '\uD83E\uDDEC', arXivCategories: ['physics.med-ph', 'q-bio'], inspireQuery: 'biomedical physics', color: 'from-emerald-500/20 to-green-500/20' },
  { id: 'atmospheric-physics', name: 'Atmospheric Physics', description: "Physics of Earth's atmosphere and climate", icon: '\uD83C\uDF24\uFE0F', arXivCategories: ['physics.ao-ph'], inspireQuery: 'atmospheric physics', color: 'from-blue-500/20 to-sky-500/20' },
];

export function getCategoryById(id: string): CategoryInfo | undefined {
  return categories.find(c => c.id === id);
}
`);

// ─── 4. src/lib/search-utils.ts ─────────────────────────────────────────────
w('src/lib/search-utils.ts', `import { Paper } from '@/types/paper';

function normalizeStr(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function deduplicatePapers(papers: Paper[]): Paper[] {
  const map = new Map<string, Paper>();
  for (const paper of papers) {
    const key = normalizeStr(paper.title);
    const existing = map.get(key);
    if (!existing) { map.set(key, paper); }
    else {
      const merged: Paper = { ...existing, pdfUrl: paper.pdfUrl || existing.pdfUrl, source: existing.source, abstract: paper.abstract.length > existing.abstract.length ? paper.abstract : existing.abstract, doi: paper.doi || existing.doi, citations: Math.max(paper.citations ?? 0, existing.citations ?? 0), categories: [...new Set([...existing.categories, ...paper.categories])] };
      map.set(key, merged);
    }
  }
  return Array.from(map.values());
}

export function rankPapers(papers: Paper[], sortBy: 'relevance' | 'newest' | 'citations' = 'relevance'): Paper[] {
  const sorted = [...papers];
  if (sortBy === 'newest') sorted.sort((a, b) => { const dA = a.publishedDate ? new Date(a.publishedDate).getTime() : 0; const dB = b.publishedDate ? new Date(b.publishedDate).getTime() : 0; return dB - dA; });
  else if (sortBy === 'citations') sorted.sort((a, b) => (b.citations ?? 0) - (a.citations ?? 0));
  return sorted;
}

const TOPIC_EXPANSIONS: Record<string, string[]> = {
  quantum: ['quantum field theory', 'quantum computing', 'quantum entanglement', 'quantum gravity', 'quantum information'],
  gravity: ['general relativity', 'gravitational waves', 'quantum gravity', 'modified gravity', 'dark matter'],
  dark: ['dark matter', 'dark energy', 'dark photon', 'dark sector', 'primordial black holes'],
  black: ['black hole', 'black hole thermodynamics', 'black hole entropy', 'black hole information', 'superradiance'],
  super: ['supersymmetry', 'superconductivity', 'superconductor', 'superfluid', 'supergravity'],
  condensed: ['condensed matter', 'topological insulator', 'quantum hall effect', 'strongly correlated systems'],
  particle: ['standard model', 'higgs boson', 'neutrino physics', 'quark', 'gauge theory'],
  astro: ['astrophysics', 'cosmology', 'gravitational waves', 'exoplanet', 'supernova'],
  nuclear: ['nuclear structure', 'nuclear reactions', 'heavy ion collisions', 'nuclear astrophysics'],
  plasma: ['plasma physics', 'fusion', 'magnetohydrodynamics', 'tokamak', 'laser plasma'],
  machine: ['machine learning physics', 'physics-informed ML', 'deep learning applications'],
  climate: ['climate physics', 'atmospheric dynamics', 'ocean circulation', 'climate modeling'],
};

export function getTopicSuggestions(query: string): string[] {
  const lower = query.toLowerCase().trim();
  const words = lower.split(/\\s+/);
  const suggestions: string[] = [];
  const seen = new Set<string>();
  for (const word of words) {
    const expansions = TOPIC_EXPANSIONS[word];
    if (expansions) { for (const exp of expansions) { if (!seen.has(exp) && exp !== lower) { suggestions.push(exp); seen.add(exp); } } }
  }
  return suggestions.slice(0, 5);
}

export const POPULAR_SEARCHES: string[] = ['quantum computing', 'gravitational waves', 'dark matter', 'superconductivity', 'machine learning physics', 'topological insulator', 'higgs boson', 'climate modeling', 'fusion energy', 'black holes'];
`);

// ─── 5. src/store/watchlist.ts ───────────────────────────────────────────────
w('src/store/watchlist.ts', `import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Paper } from '@/types/paper';

interface WatchlistState {
  papers: Paper[];
  addPaper: (paper: Paper) => void;
  removePaper: (id: string) => void;
  hasPaper: (id: string) => boolean;
  clearAll: () => void;
  paperCount: () => number;
}

export const useWatchlistStore = create<WatchlistState>()(
  persist(
    (set, get) => ({
      papers: [],
      addPaper: (paper: Paper) => { set((state) => { if (state.papers.some((p) => p.id === paper.id)) return state; return { papers: [paper, ...state.papers] }; }); },
      removePaper: (id: string) => set((state) => ({ papers: state.papers.filter((p) => p.id !== id) })),
      hasPaper: (id: string) => get().papers.some((p) => p.id === id),
      clearAll: () => set({ papers: [] }),
      paperCount: () => get().papers.length,
    }),
    { name: 'physics-watchlist' }
  )
);
`);

// ─── 6. src/components/ThemeToggle.tsx ───────────────────────────────────────
w('src/components/ThemeToggle.tsx', `'use client';

import { useTheme } from 'next-themes';
import { useSyncExternalStore } from 'react';
import { Sun, Moon } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';

const emptySubscribe = () => () => {};

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

  if (!mounted) {
    return <Button variant="ghost" size="icon" className="h-9 w-9" aria-label="Toggle theme"><span className="h-4 w-4" /></Button>;
  }

  const isDark = resolvedTheme === 'dark';

  return (
    <Button variant="ghost" size="icon" className="h-9 w-9 cursor-pointer" onClick={() => setTheme(isDark ? 'light' : 'dark')} aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}>
      <motion.div initial={false} animate={{ rotate: isDark ? 180 : 0, scale: 1 }} transition={{ duration: 0.3, ease: 'easeInOut' }}>
        {isDark ? <Moon className="h-4 w-4 text-yellow-300" /> : <Sun className="h-4 w-4 text-amber-500" />}
      </motion.div>
    </Button>
  );
}
`);

// ─── 7. src/components/SourceBadge.tsx ────────────────────────────────────────
w('src/components/SourceBadge.tsx', `'use client';

import { Badge } from '@/components/ui/badge';
import type { PaperSource } from '@/types/paper';

interface SourceBadgeProps { source: PaperSource; }

const sourceStyles: Record<PaperSource, string> = {
  arXiv: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
  INSPIRE: 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300',
  CORE: 'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300',
  'NASA ADS': 'bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-300',
  CERN: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
  DOAJ: 'bg-teal-100 text-teal-800 dark:bg-teal-900/50 dark:text-teal-300',
  Unpaywall: 'bg-neutral-100 text-neutral-700 dark:bg-neutral-800/50 dark:text-neutral-300',
};

export function SourceBadge({ source }: SourceBadgeProps) {
  return <Badge variant="secondary" className={\`border-0 text-[11px] font-medium px-1.5 py-0 \${sourceStyles[source] ?? sourceStyles.Unpaywall}\`}>{source}</Badge>;
}
`);

// ─── 8. src/components/Header.tsx ────────────────────────────────────────────
w('src/components/Header.tsx', `'use client';

import { RefreshCw, BookmarkCheck } from 'lucide-react';
import { motion } from 'framer-motion';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useWatchlistStore } from '@/store/watchlist';

interface HeaderProps {
  onReset: () => void;
  onSync: () => void;
  isSyncing?: boolean;
  onOpenWatchlist: () => void;
}

export function Header({ onReset, onSync, isSyncing = false, onOpenWatchlist }: HeaderProps) {
  const paperCount = useWatchlistStore((s) => s.papers.length);

  return (
    <motion.header initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: 'easeOut' }} className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
        <button onClick={onReset} className="group flex items-center gap-2.5 cursor-pointer" aria-label="Return to home">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-lg">\u269B\uFE0F</span>
          <div className="flex flex-col">
            <h1 className="text-sm font-semibold tracking-tight text-foreground sm:text-base leading-tight">Free Physics Research Engine</h1>
            <span className="hidden text-[11px] text-muted-foreground sm:block">Search across arXiv, INSPIRE-HEP &amp; more</span>
          </div>
        </button>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Button variant="outline" size="sm" onClick={onSync} disabled={isSyncing} className="h-8 gap-1.5 text-xs cursor-pointer" aria-label="Sync latest papers">
            <RefreshCw className={\`h-3.5 w-3.5 \${isSyncing ? 'animate-spin' : ''}\`} />
            <span className="hidden sm:inline">Sync</span>
          </Button>
          <Button variant="outline" size="sm" onClick={onOpenWatchlist} className="relative h-8 gap-1.5 text-xs cursor-pointer" aria-label="Open watchlist">
            <BookmarkCheck className="h-3.5 w-3.5 text-amber-500" />
            <span className="hidden sm:inline">Watchlist</span>
            {paperCount > 0 && <Badge className="absolute -top-1.5 -right-1.5 h-4 min-w-4 px-1 text-[10px] flex items-center justify-center bg-amber-500 text-white border-0">{paperCount > 9 ? '9+' : paperCount}</Badge>}
          </Button>
          <ThemeToggle />
        </div>
      </div>
    </motion.header>
  );
}
`);

// ─── 9. src/components/Footer.tsx ────────────────────────────────────────────
w('src/components/Footer.tsx', `'use client';

import { Separator } from '@/components/ui/separator';

const FOOTER_SOURCES = [
  { label: 'Google Scholar', href: 'https://scholar.google.com' },
  { label: 'arXiv', href: 'https://arxiv.org' },
  { label: 'INSPIRE-HEP', href: 'https://inspirehep.net' },
  { label: 'Semantic Scholar', href: 'https://www.semanticscholar.org' },
  { label: 'ResearchGate', href: 'https://www.researchgate.net' },
  { label: 'PubMed', href: 'https://pubmed.ncbi.nlm.nih.gov' },
  { label: 'IEEE Xplore', href: 'https://ieeexplore.ieee.org' },
  { label: 'ACM Digital Library', href: 'https://dl.acm.org' },
  { label: 'SpringerLink', href: 'https://link.springer.com' },
  { label: 'Scopus', href: 'https://www.scopus.com' },
  { label: 'DOAJ', href: 'https://doaj.org' },
  { label: 'NASA ADS', href: 'https://ui.adsabs.harvard.edu' },
];

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border/40 bg-background/80 backdrop-blur-sm">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="mb-4 text-center">
          <h3 className="text-sm font-semibold text-foreground">Free Physics Research Engine</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">Open Access &bull; No Paywall &bull; No Login</p>
        </div>
        <Separator className="mx-auto mb-4 max-w-xs" />
        <nav aria-label="External resources" className="mb-4 grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-3 lg:grid-cols-4">
          {FOOTER_SOURCES.map((link) => (
            <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer" className="text-xs text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline text-center">{link.label}</a>
          ))}
        </nav>
        <p className="text-center text-[11px] text-muted-foreground/70">Powered by free public APIs</p>
      </div>
    </footer>
  );
}
`);

// ─── 10. src/components/SearchBar.tsx ────────────────────────────────────────
w('src/components/SearchBar.tsx', `'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Search, X, Loader2, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import type { SearchSuggestion } from '@/types/paper';
import { clientSuggestions } from '@/lib/client-api';

interface SearchBarProps {
  onSearch: (query: string) => void;
  initialQuery?: string;
  isLoading?: boolean;
}

export function SearchBar({ onSearch, initialQuery = '', isLoading = false }: SearchBarProps) {
  const [query, setQuery] = useState(initialQuery);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState(-1);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const fetchSuggestions = useCallback(async (q: string) => {
    try {
      const data = await clientSuggestions(q);
      const raw = Array.isArray(data.suggestions) ? data.suggestions : [];
      setSuggestions(raw.map((s: string) => ({ query: s, type: 'expansion' as const })));
      setHighlightIdx(-1);
    } catch { setSuggestions([]); }
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (query.trim().length < 2) return;
    debounceRef.current = setTimeout(() => { fetchSuggestions(query); setShowSuggestions(true); }, 300);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [query, fetchSuggestions]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) { setShowSuggestions(false); setHighlightIdx(-1); }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const canShow = showSuggestions && query.trim().length >= 2 && suggestions.length > 0;

  const handleSearch = useCallback(() => {
    const t = query.trim(); if (!t) return;
    setShowSuggestions(false); setHighlightIdx(-1); onSearch(t);
  }, [query, onSearch]);

  const handleSugClick = (s: SearchSuggestion) => { setQuery(s.query); setShowSuggestions(false); setHighlightIdx(-1); onSearch(s.query); };

  const handleClear = () => { setQuery(''); setSuggestions([]); setShowSuggestions(false); setHighlightIdx(-1); inputRef.current?.focus(); };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') { if (highlightIdx >= 0 && suggestions[highlightIdx]) handleSugClick(suggestions[highlightIdx]); else handleSearch(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setHighlightIdx((p) => p < suggestions.length - 1 ? p + 1 : 0); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHighlightIdx((p) => p > 0 ? p - 1 : suggestions.length - 1); }
    else if (e.key === 'Escape') { setShowSuggestions(false); setHighlightIdx(-1); inputRef.current?.blur(); }
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl mx-auto">
      <motion.div className="relative flex items-center gap-2 rounded-xl border border-border bg-background shadow-sm focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/20 transition-all" layout>
        <Search className="ml-3.5 h-4.5 w-4.5 shrink-0 text-muted-foreground" />
        <Input ref={inputRef} value={query} onChange={(e) => setQuery(e.target.value)} onFocus={() => { if (suggestions.length > 0 && query.trim().length >= 2) setShowSuggestions(true); }} onKeyDown={handleKeyDown} placeholder="Search physics papers, topics, authors\u2026" className="h-12 border-0 bg-transparent px-2 text-sm shadow-none focus-visible:ring-0 sm:h-14 sm:text-base" aria-label="Search query" aria-autocomplete="list" aria-expanded={canShow} role="combobox" />
        {query && <Button variant="ghost" size="icon" onClick={handleClear} className="h-8 w-8 shrink-0 rounded-full text-muted-foreground hover:text-foreground cursor-pointer" aria-label="Clear search"><X className="h-3.5 w-3.5" /></Button>}
        <Button onClick={handleSearch} disabled={isLoading || !query.trim()} className="mr-1.5 h-9 shrink-0 rounded-lg px-4 cursor-pointer" aria-label="Search">
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          <span className="ml-1.5 hidden sm:inline text-sm">Search</span>
        </Button>
      </motion.div>
      <AnimatePresence>
        {canShow && (
          <motion.div initial={{ opacity: 0, y: -4, scaleY: 0.95 }} animate={{ opacity: 1, y: 0, scaleY: 1 }} exit={{ opacity: 0, y: -4, scaleY: 0.95 }} transition={{ duration: 0.15 }} className="absolute top-full z-50 mt-1.5 w-full origin-top overflow-hidden rounded-lg border border-border bg-popover shadow-lg" role="listbox">
            <div className="max-h-64 overflow-y-auto p-1.5">
              {suggestions.map((sug, idx) => (
                <button key={\`\${sug.query}-\${idx}\`} onClick={() => handleSugClick(sug)} onMouseEnter={() => setHighlightIdx(idx)} className={\`flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm transition-colors cursor-pointer \${idx === highlightIdx ? 'bg-accent text-accent-foreground' : 'hover:bg-accent'}\`} role="option">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  <span className="flex-1 truncate">{sug.query}</span>
                  <span className="shrink-0 text-[11px] capitalize text-muted-foreground">{sug.type}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
`);

// ─── 11. src/components/CategoryCards.tsx ────────────────────────────────────
w('src/components/CategoryCards.tsx', `'use client';

import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { categories } from '@/lib/categories';

interface CategoryCardsProps { onCategorySelect: (categoryId: string) => void; }

const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.04 } } };
const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } } };

export function CategoryCards({ onCategorySelect }: CategoryCardsProps) {
  return (
    <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {categories.map((cat) => (
        <motion.div key={cat.id} variants={item}>
          <Card onClick={() => onCategorySelect(cat.id)} className="group cursor-pointer overflow-hidden border-border/60 transition-shadow hover:shadow-md">
            <CardContent className={\`relative p-4 bg-gradient-to-br \${cat.color}\`}>
              <div className="flex items-start gap-3">
                <span className="text-2xl leading-none" role="img" aria-hidden="true">{cat.icon}</span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-semibold leading-tight text-foreground group-hover:text-primary transition-colors">{cat.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground line-clamp-2">{cat.description}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </motion.div>
  );
}
`);

// ─── 12. src/components/PaperCard.tsx ────────────────────────────────────────
w('src/components/PaperCard.tsx', `'use client';

import { useState } from 'react';
import { ExternalLink, FileText, Quote, Bookmark, BookmarkCheck, Download } from 'lucide-react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SourceBadge } from '@/components/SourceBadge';
import { useWatchlistStore } from '@/store/watchlist';
import type { Paper } from '@/types/paper';

interface PaperCardProps { paper: Paper; }
const MAX_ABSTRACT = 300;

export function PaperCard({ paper }: PaperCardProps) {
  const [expanded, setExpanded] = useState(false);
  const { addPaper, removePaper, hasPaper } = useWatchlistStore();
  const isWatched = hasPaper(paper.id);
  const needsTruncate = paper.abstract.length > MAX_ABSTRACT;
  const displayAbstract = expanded || !needsTruncate ? paper.abstract : paper.abstract.slice(0, MAX_ABSTRACT).replace(/\\s+\\S*$/, '') + '\u2026';
  const authorStr = paper.authors.length > 5 ? paper.authors.slice(0, 5).join(', ') + ', et al.' : paper.authors.join(', ');

  const toggleWatch = (e: React.MouseEvent) => { e.preventDefault(); e.stopPropagation(); if (isWatched) removePaper(paper.id); else addPaper(paper); };
  const downloadPdf = (e: React.MouseEvent) => { e.preventDefault(); e.stopPropagation(); if (!paper.pdfUrl) return; window.open(paper.pdfUrl, '_blank'); };

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} whileHover={{ y: -1 }}>
      <Card className="h-full border-border/60 transition-shadow hover:shadow-md">
        <CardContent className="flex flex-col gap-3 p-4 sm:p-5">
          {paper.sourceUrl ? (
            <a href={paper.sourceUrl} target="_blank" rel="noopener noreferrer" className="group/title inline-flex items-start gap-1.5">
              <h3 className="text-sm font-semibold leading-snug text-foreground group-hover/title:text-primary transition-colors sm:text-base">{paper.title}</h3>
              <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover/title:opacity-100" />
            </a>
          ) : <h3 className="text-sm font-semibold leading-snug text-foreground sm:text-base">{paper.title}</h3>}
          <p className="text-xs text-muted-foreground sm:text-sm">{authorStr || 'Unknown authors'}</p>
          <div className="flex flex-wrap items-center gap-1.5">
            <SourceBadge source={paper.source} />
            {paper.year && <Badge variant="secondary" className="text-[11px] px-1.5 py-0 font-normal">{paper.year}</Badge>}
            {paper.citations != null && paper.citations > 0 && <Badge variant="outline" className="gap-1 text-[11px] px-1.5 py-0 font-normal"><Quote className="h-2.5 w-2.5" />{paper.citations}</Badge>}
            {paper.categories.slice(0, 3).map((cat) => <Badge key={cat} variant="outline" className="text-[11px] px-1.5 py-0 font-normal text-muted-foreground">{cat}</Badge>)}
          </div>
          {paper.journalRef && <p className="text-[11px] italic text-muted-foreground">{paper.journalRef}</p>}
          {paper.abstract && (
            <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
              {displayAbstract}
              {needsTruncate && <button onClick={(e) => { e.stopPropagation(); setExpanded(!expanded); }} className="ml-1 font-medium text-primary hover:underline cursor-pointer">{expanded ? 'Show less' : 'Show more'}</button>}
            </p>
          )}
          <div className="mt-auto pt-1 flex items-center gap-2 flex-wrap">
            <Button variant="ghost" size="sm" onClick={toggleWatch} className={\`h-7 gap-1.5 text-xs px-2 cursor-pointer \${isWatched ? 'text-amber-600 hover:text-amber-700 dark:text-amber-400' : 'text-muted-foreground hover:text-foreground'}\`} aria-label={isWatched ? 'Remove from watchlist' : 'Add to watchlist'}>
              {isWatched ? <><BookmarkCheck className="h-3.5 w-3.5" /><span className="hidden sm:inline">Watching</span></> : <><Bookmark className="h-3.5 w-3.5" /><span className="hidden sm:inline">Watch</span></>}
            </Button>
            {paper.pdfUrl && (
              <>
                <Button asChild variant="outline" size="sm" className="h-7 gap-1.5 text-xs border-green-600/30 text-green-700 hover:bg-green-50 dark:border-green-400/30 dark:text-green-400 cursor-pointer">
                  <a href={paper.pdfUrl} target="_blank" rel="noopener noreferrer"><FileText className="h-3.5 w-3.5" /><span className="hidden sm:inline">Open</span> PDF</a>
                </Button>
                <Button variant="outline" size="sm" onClick={downloadPdf} className="h-7 gap-1.5 text-xs cursor-pointer border-primary/30 text-primary hover:bg-primary/5" aria-label="Download PDF">
                  <Download className="h-3.5 w-3.5" /><span className="hidden sm:inline">Download</span>
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
`);

// ─── 13. src/components/PaperList.tsx ────────────────────────────────────────
w('src/components/PaperList.tsx', `'use client';

import { useEffect, useRef, useCallback } from 'react';
import { FileX2 } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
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
      <Skeleton className="h-5 w-3/4" /><Skeleton className="h-3.5 w-1/2" />
      <div className="flex gap-1.5"><Skeleton className="h-5 w-14 rounded-full" /><Skeleton className="h-5 w-10 rounded-full" /><Skeleton className="h-5 w-16 rounded-full" /></div>
      <div className="space-y-1.5"><Skeleton className="h-3 w-full" /><Skeleton className="h-3 w-5/6" /><Skeleton className="h-3 w-2/3" /></div>
    </div>
  );
}

export function PaperList({ papers, isLoading, hasMore, onLoadMore, totalResults, sortBy, onSortChange }: PaperListProps) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const observerCallback = useCallback((entries: IntersectionObserverEntry[]) => { if (entries[0].isIntersecting && hasMore && !isLoading) onLoadMore(); }, [hasMore, isLoading, onLoadMore]);

  useEffect(() => {
    const el = sentinelRef.current; if (!el) return;
    const observer = new IntersectionObserver(observerCallback, { rootMargin: '400px' });
    observer.observe(el); return () => observer.disconnect();
  }, [observerCallback]);

  if (!isLoading && papers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
        <FileX2 className="h-10 w-10 text-muted-foreground/50" />
        <p className="text-sm text-muted-foreground">No papers found.</p>
        <p className="text-xs text-muted-foreground/70">Try a different search term or browse categories.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">Showing <span className="font-medium text-foreground">{papers.length}</span>{totalResults > 0 && <> of <span className="font-medium text-foreground">{totalResults.toLocaleString()}</span></>} results</p>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Sort by:</span>
          <Select value={sortBy} onValueChange={(v) => onSortChange(v as SortOption)}>
            <SelectTrigger className="h-8 w-[140px] text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="relevance">Relevance</SelectItem>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="citations">Most Cited</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-3">{papers.map((paper) => <PaperCard key={paper.id} paper={paper} />)}</div>
      {isLoading && <div className="space-y-3 pt-2">{Array.from({ length: 3 }).map((_, i) => <PaperSkeleton key={i} />)}</div>}
      {hasMore && <div ref={sentinelRef} className="h-1" aria-hidden="true" />}
      {!hasMore && papers.length > 0 && !isLoading && <p className="py-6 text-center text-xs text-muted-foreground/60">End of results</p>}
    </div>
  );
}
`);

// ─── 14. src/components/WatchlistDrawer.tsx ──────────────────────────────────
w('src/components/WatchlistDrawer.tsx', `'use client';

import { BookmarkCheck, ExternalLink, FileText, Download, Trash2, BookOpen } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useWatchlistStore } from '@/store/watchlist';
import type { Paper } from '@/types/paper';

interface WatchlistDrawerProps { open: boolean; onOpenChange: (open: boolean) => void; }

export function WatchlistDrawer({ open, onOpenChange }: WatchlistDrawerProps) {
  const { papers, removePaper, clearAll } = useWatchlistStore();
  const handleRemove = (e: React.MouseEvent, id: string) => { e.preventDefault(); e.stopPropagation(); removePaper(id); };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-md">
        <SheetHeader className="pr-8">
          <SheetTitle className="flex items-center gap-2">
            <BookmarkCheck className="h-5 w-5 text-amber-500" />Watchlist
            {papers.length > 0 && <Badge variant="secondary" className="ml-1 text-[11px]">{papers.length}</Badge>}
          </SheetTitle>
          <SheetDescription>Papers you&apos;re tracking. Saved locally in your browser.</SheetDescription>
        </SheetHeader>
        {papers.length > 0 && (
          <div className="px-4">
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">{papers.length} paper{papers.length !== 1 ? 's' : ''} saved</p>
              <Button variant="ghost" size="sm" onClick={clearAll} className="h-6 gap-1 text-xs text-destructive hover:text-destructive px-2 cursor-pointer"><Trash2 className="h-3 w-3" />Clear all</Button>
            </div>
            <Separator className="mt-2" />
          </div>
        )}
        <ScrollArea className="flex-1 px-4">
          {papers.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <BookOpen className="h-10 w-10 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">No papers in your watchlist</p>
              <p className="text-xs text-muted-foreground/70">Click the bookmark icon on any paper to add it here.</p>
            </div>
          ) : (
            <div className="space-y-3 py-2">
              {papers.map((paper) => (
                <div key={paper.id} className="group relative rounded-lg border border-border/60 p-3 transition-colors hover:bg-muted/30">
                  <Button variant="ghost" size="icon" onClick={(e) => handleRemove(e, paper.id)} className="absolute top-2 right-2 h-6 w-6 opacity-0 transition-opacity group-hover:opacity-100 cursor-pointer" aria-label="Remove"><Trash2 className="h-3 w-3 text-muted-foreground hover:text-destructive" /></Button>
                  {paper.sourceUrl ? <a href={paper.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-start gap-1 pr-6"><h4 className="text-sm font-medium leading-snug text-foreground hover:text-primary transition-colors line-clamp-2">{paper.title}</h4><ExternalLink className="mt-0.5 h-3 w-3 shrink-0 text-muted-foreground" /></a> : <h4 className="text-sm font-medium leading-snug text-foreground line-clamp-2 pr-6">{paper.title}</h4>}
                  <p className="mt-1 text-[11px] text-muted-foreground">{paper.authors.length > 3 ? paper.authors.slice(0, 3).join(', ') + ', et al.' : paper.authors.join(', ')}</p>
                  <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                    {paper.year && <Badge variant="secondary" className="text-[10px] px-1.5 py-0 font-normal">{paper.year}</Badge>}
                    {paper.source && <Badge variant="outline" className="text-[10px] px-1.5 py-0 font-normal">{paper.source}</Badge>}
                  </div>
                  {paper.pdfUrl && (
                    <div className="mt-2 flex items-center gap-2">
                      <Button asChild variant="outline" size="sm" className="h-6 gap-1 text-[11px] border-green-600/30 text-green-700 dark:border-green-400/30 dark:text-green-400 cursor-pointer"><a href={paper.pdfUrl} target="_blank" rel="noopener noreferrer"><FileText className="h-3 w-3" />Open</a></Button>
                      <Button variant="outline" size="sm" onClick={(e) => { e.preventDefault(); window.open(paper.pdfUrl, '_blank'); }} className="h-6 gap-1 text-[11px] cursor-pointer"><Download className="h-3 w-3" />Download</Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
`);

// ─── 15. src/components/ExternalSources.tsx ─────────────────────────────────
w('src/components/ExternalSources.tsx', `'use client';

import { motion } from 'framer-motion';
import { ExternalLink, Globe, GraduationCap, Brain, HeartPulse, Cpu, Monitor, BookOpen, Database, FileSearch, FilePlus, Atom, Telescope } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const SOURCES = [
  { name: 'Google Scholar', url: 'https://scholar.google.com', description: 'Broadest academic search engine', icon: GraduationCap, color: 'text-blue-500' },
  { name: 'ResearchGate', url: 'https://www.researchgate.net', description: 'Network for researchers, share papers', icon: Globe, color: 'text-emerald-500' },
  { name: 'Semantic Scholar', url: 'https://www.semanticscholar.org', description: 'AI-powered paper search by Allen AI', icon: Brain, color: 'text-violet-500' },
  { name: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov', description: 'Biomedical / life sciences papers (NIH)', icon: HeartPulse, color: 'text-rose-500' },
  { name: 'IEEE Xplore', url: 'https://ieeexplore.ieee.org', description: 'Engineering & technology papers', icon: Cpu, color: 'text-sky-600' },
  { name: 'ACM Digital Library', url: 'https://dl.acm.org', description: 'Computer science papers', icon: Monitor, color: 'text-orange-500' },
  { name: 'SpringerLink', url: 'https://link.springer.com', description: 'Science / medicine / engineering journals', icon: BookOpen, color: 'text-cyan-600' },
  { name: 'Scopus', url: 'https://www.scopus.com', description: 'Largest abstract citation database', icon: Database, color: 'text-amber-600' },
  { name: 'DOAJ', url: 'https://doaj.org', description: 'Directory of Open Access Journals', icon: FileSearch, color: 'text-lime-600' },
  { name: 'Preprints.org', url: 'https://www.preprints.org', description: 'Multidisciplinary preprint server', icon: FilePlus, color: 'text-teal-500' },
  { name: 'arXiv (direct)', url: 'https://arxiv.org', description: 'Physics / math / CS preprint server', icon: Atom, color: 'text-red-500' },
  { name: 'NASA ADS', url: 'https://ui.adsabs.harvard.edu', description: 'Astrophysics Data System', icon: Telescope, color: 'text-indigo-400' },
];

const cV = { hidden: {}, visible: { transition: { staggerChildren: 0.04 } } };
const iV = { hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0, transition: { duration: 0.3 } } };

export function ExternalSources() {
  return (
    <section>
      <div className="mb-4 flex items-center gap-2">
        <Globe className="h-4.5 w-4.5 text-muted-foreground" />
        <h3 className="text-base font-semibold sm:text-lg">External Paper Sources</h3>
      </div>
      <p className="mb-4 text-xs text-muted-foreground sm:text-sm">Explore papers across the world&apos;s top academic databases and search engines.</p>
      <motion.div variants={cV} initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-40px' }} className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {SOURCES.map((source) => (
          <motion.div key={source.name} variants={iV}>
            <motion.div whileHover={{ y: -3, scale: 1.02 }} whileTap={{ scale: 0.98 }} transition={{ type: 'spring', stiffness: 400, damping: 20 }}>
              <Card className="h-full border-border/60 transition-shadow hover:shadow-md">
                <CardContent className="flex flex-col gap-2.5 p-4">
                  <div className="flex items-center gap-2.5">
                    <div className={\`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted/60 \${source.color}\`}><source.icon className="h-4.5 w-4.5" /></div>
                    <h4 className="text-sm font-semibold leading-tight">{source.name}</h4>
                  </div>
                  <p className="text-[11px] leading-relaxed text-muted-foreground sm:text-xs">{source.description}</p>
                  <Button asChild variant="ghost" size="sm" className="mt-auto h-7 w-full justify-start gap-1.5 text-xs text-muted-foreground hover:text-foreground px-2 cursor-pointer">
                    <a href={source.url} target="_blank" rel="noopener noreferrer">Visit <ExternalLink className="h-3 w-3" /></a>
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
`);

// ─── 16. src/lib/client-api.ts ───────────────────────────────────────────────
w('src/lib/client-api.ts', `/**
 * Client-side API service. All calls happen in the browser.
 * arXiv: via CORS proxy | INSPIRE: direct CORS | CORE: direct
 */

import type { Paper, PaperSource } from '@/types/paper';
import { deduplicatePapers, rankPapers, getTopicSuggestions } from '@/lib/search-utils';

export interface ClientSearchParams { query: string; start?: number; max?: number; sortBy?: 'relevance' | 'newest' | 'citations'; category?: string; }
export interface ClientSearchResult { papers: Paper[]; totalResults: number; sources: PaperSource[]; time: number; }
export interface ClientLatestParams { max?: number; category?: string; }

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => { const t = setTimeout(() => reject(new Error('Timeout')), ms); promise.then((v) => { clearTimeout(t); resolve(v); }, (e) => { clearTimeout(t); reject(e); }); });
}

const ARXIV_API = 'https://export.arxiv.org/api/query';
const CORS_PROXY = 'https://corsproxy.io/?';
const INSPIRE_API = 'https://inspirehep.net/api/literature';
const CORE_API = 'https://api.core.ac.uk/v3/search/works';

async function fetchArxivClient(p: { query: string; start: number; max: number; category?: string; sortBy?: string }): Promise<Paper[]> {
  const sq = p.category ? \`cat:\${p.category}+AND+all:\${encodeURIComponent(p.query)}\` : \`all:\${encodeURIComponent(p.query)}\`;
  const sort = p.sortBy === 'newest' ? 'sortBy=submittedDate&sortOrder=descending' : 'sortBy=relevance&sortOrder=descending';
  const url = \`\${CORS_PROXY}\${encodeURIComponent(\`\${ARXIV_API}?search_query=\${sq}&start=\${p.start}&max_results=\${p.max}&\${sort}\`)}\`;
  const res = await withTimeout(fetch(url, { headers: { Accept: 'application/xml' } }), 10000);
  if (!res.ok) throw new Error(\`arXiv \${res.status}\`);
  return parseArxivXML(await res.text());
}

async function fetchInspireClient(p: { query: string; start: number; max: number; sortBy?: string }): Promise<Paper[]> {
  const sort = p.sortBy === 'newest' ? 'mostrecent' : 'mostcitations';
  const url = \`\${INSPIRE_API}?q=\${encodeURIComponent(p.query)}&sort=\${sort}&size=\${p.max}&page=\${Math.floor(p.start / p.max) + 1}\`;
  const res = await withTimeout(fetch(url, { headers: { Accept: 'application/json' } }), 8000);
  if (res.status === 429) throw new Error('INSPIRE rate limited');
  if (!res.ok) throw new Error(\`INSPIRE \${res.status}\`);
  return parseInspireResults(await res.json());
}

async function fetchCoreClient(p: { query: string; start: number; max: number }): Promise<Paper[]> {
  const url = \`\${CORE_API}?q=\${encodeURIComponent(p.query)}&offset=\${p.start}&limit=\${p.max}\`;
  const res = await withTimeout(fetch(url, { headers: { Accept: 'application/json' } }), 5000);
  if (res.status === 429) throw new Error('CORE rate limited');
  if (!res.ok) throw new Error(\`CORE \${res.status}\`);
  return parseCoreResults((await res.json()).results || []);
}

async function fetchArxivLatest(p: { max: number; category?: string }): Promise<Paper[]> {
  const sq = p.category ? \`cat:\${p.category}\` : 'cat:physics*';
  const url = \`\${CORS_PROXY}\${encodeURIComponent(\`\${ARXIV_API}?search_query=\${sq}&start=0&max_results=\${p.max}&sortBy=submittedDate&sortOrder=descending\`)}\`;
  const res = await withTimeout(fetch(url, { headers: { Accept: 'application/xml' } }), 10000);
  if (!res.ok) throw new Error(\`arXiv \${res.status}\`);
  return parseArxivXML(await res.text());
}

async function fetchInspireLatest(p: { max: number; category?: string }): Promise<Paper[]> {
  const q = p.category ? \`arXiv:\${p.category}\` : 'arXiv:physics';
  const url = \`\${INSPIRE_API}?q=\${encodeURIComponent(q)}&sort=mostrecent&size=\${p.max}\`;
  const res = await withTimeout(fetch(url, { headers: { Accept: 'application/json' } }), 8000);
  if (res.status === 429) throw new Error('INSPIRE rate limited');
  if (!res.ok) throw new Error(\`INSPIRE \${res.status}\`);
  return parseInspireResults(await res.json());
}

async function fetchCoreLatest(p: { max: number; category?: string }): Promise<Paper[]> {
  const q = p.category || 'physics';
  const url = \`\${CORE_API}?q=\${encodeURIComponent(q)}&offset=0&limit=\${p.max}\`;
  const res = await withTimeout(fetch(url, { headers: { Accept: 'application/json' } }), 5000);
  if (res.status === 429) throw new Error('CORE rate limited');
  if (!res.ok) throw new Error(\`CORE \${res.status}\`);
  return parseCoreResults((await res.json()).results || []);
}

function parseArxivXML(xml: string): Paper[] {
  const papers: Paper[] = [];
  const er = /<entry>([\\s\\S]*?)<\\/entry>/g;
  let m: RegExpExecArray | null;
  while ((m = er.exec(xml)) !== null) { try { const p = parseArxivEntry(m[1]); if (p) papers.push(p); } catch {} }
  return papers;
}

function xt(s: string, o: string, c: string): string | null { const i = s.indexOf(o); if (i === -1) return null; const j = s.indexOf(c, i + o.length); return j === -1 ? null : s.slice(i + o.length, j); }
function ct(t: string): string { return t.replace(/\\s+/g, ' ').trim(); }

function parseArxivEntry(entry: string): Paper | null {
  const idM = entry.match(/<id>(.*?)<\\/id>/);
  const arxivId = idM ? (idM[1].match(/(\\d{4}\\.\\d{4,5}(?:v\\d+)?)/) || [null, idM[1].match(/([a-z-]+\\/[\\d]+)/)?.[1]])[1] : null;
  if (!arxivId) return null;
  const authors: string[] = []; const ar = /<author>[\\s\\S]*?<name>(.*?)<\\/name>[\\s\\S]*?<\\/author>/g; let am: RegExpExecArray | null;
  while ((am = ar.exec(entry)) !== null) authors.push(ct(am[1]));
  const cats: string[] = []; const cr = /<category\\s+term="([^"]+)"/g; let cm: RegExpExecArray | null;
  while ((cm = cr.exec(entry)) !== null) cats.push(cm[1]);
  const pd = xt(entry, '<published>', '</published>');
  return { id: \`arxiv-\${arxivId}\`, title: ct(xt(entry, '<title>', '</title>') || 'Untitled'), authors, year: pd ? parseInt(pd.substring(0, 4), 10) || null : null, abstract: ct(xt(entry, '<summary>', '</summary>') || ''), pdfUrl: \`https://arxiv.org/pdf/\${arxivId}\`, source: 'arXiv', sourceUrl: \`https://arxiv.org/abs/\${arxivId}\`, doi: xt(entry, '<doi>', '</doi>'), citations: null, categories: cats, publishedDate: pd, updatedDate: xt(entry, '<updated>', '</updated>'), journalRef: xt(entry, '<journal_ref>', '</journal_ref>') };
}

interface InspireHit { id: string; metadata: { titles?: Array<{ title: string }>; authors?: Array<{ full_name?: string; name?: string }>; abstracts?: Array<{ value: string; source?: string }>; citation_count?: number; arxiv_eprints?: Array<{ value: string; categories?: string[] }>; external_system_identifiers?: Array<{ schema?: string; value?: string }>; publication_info?: Array<{ journal_title?: string; journal_volume?: string; page_start?: string; artid?: string; year?: number }>; earliest_date?: string; latest_date?: string; keywords?: Array<{ value: string }>; }; }

function parseInspireResults(data: { hits?: { hits: InspireHit[] } }): Paper[] { return (data.hits?.hits || []).map(parseInspireHit).filter((p): p is Paper => p !== null); }

function parseInspireHit(hit: InspireHit): Paper | null {
  const m = hit.metadata; const title = m.titles?.[0]?.title; if (!title) return null;
  const eprint = m.arxiv_eprints?.[0]; const doiObj = m.external_system_identifiers?.find(id => id.schema === 'DOI');
  const pi = m.publication_info?.[0];
  return { id: \`inspire-\${hit.id}\`, title, authors: (m.authors || []).map(a => a.full_name || a.name || 'Unknown').filter(Boolean), year: pi?.year || (m.earliest_date ? parseInt(m.earliest_date.substring(0, 4)) : null) || null, abstract: m.abstracts?.find(a => a.source === 'arXiv')?.value || m.abstracts?.[0]?.value || '', pdfUrl: eprint ? \`https://arxiv.org/pdf/\${eprint.value}\` : null, source: 'INSPIRE', sourceUrl: \`https://inspirehep.net/literature/\${hit.id}\`, doi: doiObj?.value || null, citations: m.citation_count ?? null, categories: [...(eprint?.categories || []), ...(m.keywords || []).map(k => k.value).slice(0, 5)], publishedDate: m.earliest_date || null, updatedDate: m.latest_date || null, journalRef: pi ? [pi.journal_title, pi.journal_volume, pi.page_start || pi.artid].filter(Boolean).join(' ').trim() : null };
}

interface CoreResult { id?: string; title?: string; authors?: string[]; abstract?: string | null; downloadUrl?: string | null; sourceFulltextUrls?: string[]; publishedDate?: string | null; year?: number | null; doi?: string | null; citationCount?: number | null; topics?: string[]; subjects?: string[]; journals?: Array<{ title?: string; volume?: string; pages?: string }>; }

function parseCoreResults(results: CoreResult[]): Paper[] { return results.map(parseCoreResult).filter((p): p is Paper => p !== null); }

function parseCoreResult(r: CoreResult): Paper | null {
  if (!r.title) return null; const j = r.journals?.[0];
  return { id: \`core-\${r.id || Math.random().toString(36).slice(2, 10)}\`, title: ct(r.title.replace(/<[^>]*>/g, '')), authors: Array.isArray(r.authors) ? r.authors.map(a => ct(String(a))) : [], year: r.year || (r.publishedDate ? parseInt(r.publishedDate.substring(0, 4)) : null) || null, abstract: r.abstract ? ct(r.abstract.replace(/<[^>]*>/g, '')) : '', pdfUrl: r.downloadUrl || r.sourceFulltextUrls?.[0] || null, source: 'CORE', sourceUrl: r.doi ? \`https://doi.org/\${r.doi}\` : r.downloadUrl || null, doi: r.doi || null, citations: r.citationCount ?? null, categories: [...(r.topics || []), ...(r.subjects || [])].slice(0, 10), publishedDate: r.publishedDate || null, updatedDate: null, journalRef: j ? [j.title, j.volume, j.pages].filter(Boolean).join(' ').trim() : null };
}

export async function clientSearch(params: ClientSearchParams): Promise<ClientSearchResult> {
  const start = params.start ?? 0; const max = params.max ?? 20; const sortBy = params.sortBy ?? 'relevance';
  const t0 = performance.now();
  const [ar, ir, cr] = await Promise.allSettled([fetchArxivClient({ query: params.query, start, max, category: params.category, sortBy }), fetchInspireClient({ query: params.query, start, max, sortBy }), fetchCoreClient({ query: params.query, start, max })]);
  const all: Paper[] = []; const srcs: PaperSource[] = [];
  if (ar.status === 'fulfilled') { all.push(...ar.value); if (ar.value.length > 0) srcs.push('arXiv'); }
  if (ir.status === 'fulfilled') { all.push(...ir.value); if (ir.value.length > 0) srcs.push('INSPIRE'); }
  if (cr.status === 'fulfilled') { all.push(...cr.value); if (cr.value.length > 0) srcs.push('CORE'); }
  const deduped = deduplicatePapers(all); const ranked = rankPapers(deduped, sortBy);
  return { papers: ranked, totalResults: ranked.length, sources: srcs, time: Math.round(performance.now() - t0) };
}

export async function clientLatest(params: ClientLatestParams): Promise<ClientSearchResult> {
  const max = params.max ?? 20; const t0 = performance.now();
  const [ar, ir, cr] = await Promise.allSettled([fetchArxivLatest({ max, category: params.category }), fetchInspireLatest({ max, category: params.category }), fetchCoreLatest({ max, category: params.category })]);
  const all: Paper[] = []; const srcs: PaperSource[] = [];
  if (ar.status === 'fulfilled') { all.push(...ar.value); if (ar.value.length > 0) srcs.push('arXiv'); }
  if (ir.status === 'fulfilled') { all.push(...ir.value); if (ir.value.length > 0) srcs.push('INSPIRE'); }
  if (cr.status === 'fulfilled') { all.push(...cr.value); if (cr.value.length > 0) srcs.push('CORE'); }
  const deduped = deduplicatePapers(all); const ranked = rankPapers(deduped, 'newest');
  return { papers: ranked, totalResults: ranked.length, sources: srcs, time: Math.round(performance.now() - t0) };
}

export async function clientSuggestions(query: string): Promise<{ suggestions: string[] }> {
  await new Promise(r => setTimeout(r, 50));
  return { suggestions: getTopicSuggestions(query) };
}
`);

// ─── 17. src/app/layout.tsx ──────────────────────────────────────────────────
w('src/app/layout.tsx', `import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import { ThemeProvider } from "next-themes";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Free Physics Research Engine \u2014 Search arXiv, INSPIRE-HEP & CORE",
  description: "Search millions of physics research papers from arXiv, INSPIRE-HEP, and CORE. Free, open access, no login required.",
  keywords: ["physics", "research", "arXiv", "INSPIRE-HEP", "open access", "quantum mechanics", "astrophysics", "particle physics"],
  icons: { icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg" },
  openGraph: { title: "Free Physics Research Engine", description: "Search millions of physics papers \u2014 completely free and open access", type: "website" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={\`\${geistSans.variable} \${geistMono.variable} antialiased bg-background text-foreground\`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {children}
          <Toaster position="bottom-right" richColors closeButton />
        </ThemeProvider>
      </body>
    </html>
  );
}
`);

// ─── 18. src/app/page.tsx ────────────────────────────────────────────────────
w('src/app/page.tsx', `'use client';

import { useState, useCallback } from 'react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { SearchBar } from '@/components/SearchBar';
import { CategoryCards } from '@/components/CategoryCards';
import { PaperList } from '@/components/PaperList';
import { WatchlistDrawer } from '@/components/WatchlistDrawer';
import { getCategoryById } from '@/lib/categories';
import { clientSearch, clientLatest } from '@/lib/client-api';
import { ExternalSources } from '@/components/ExternalSources';
import { POPULAR_SEARCHES } from '@/lib/search-utils';
import type { Paper, ViewMode } from '@/types/paper';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, BookOpen, Loader2, Sparkles, Search } from 'lucide-react';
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

  const buildParams = useCallback((q: string, start: number, max: number, sort: string, catId?: string | null) => {
    const p: { query: string; start: number; max: number; sortBy: 'relevance' | 'newest' | 'citations'; category?: string } = { query: q, start, max, sortBy: sort as 'relevance' | 'newest' | 'citations' };
    if (catId) { const c = getCategoryById(catId); if (c) p.category = c.arXivCategories[0]; }
    return p;
  }, []);

  const getEffectiveQuery = useCallback((): string => {
    if (query) return query;
    if (categoryId) { const c = getCategoryById(categoryId); return c?.inspireQuery || ''; }
    return '';
  }, [query, categoryId]);

  const handleSearch = useCallback(async (q: string) => {
    setQuery(q); setView('search'); setCategoryId(null); setHasSearched(true); setIsLoading(true); setError(null); setPapers([]); setCurrentPage(0);
    try { const d = await clientSearch(buildParams(q, 0, 20, sortBy)); setPapers(d.papers || []); setTotalResults(d.totalResults || 0); }
    catch (e) { setError(e instanceof Error ? e.message : 'Search failed.'); } finally { setIsLoading(false); }
  }, [sortBy, buildParams]);

  const handleCategorySelect = useCallback(async (catId: string) => {
    const c = getCategoryById(catId); if (!c) return;
    setCategoryId(catId); setView('category'); setQuery(c.name); setHasSearched(true); setIsLoading(true); setError(null); setPapers([]); setCurrentPage(0);
    try { const d = await clientSearch(buildParams(c.inspireQuery, 0, 20, 'newest', catId)); setPapers(d.papers || []); setTotalResults(d.totalResults || 0); }
    catch (e) { setError(e instanceof Error ? e.message : 'Failed to load category.'); } finally { setIsLoading(false); }
  }, [buildParams]);

  const handleLoadMore = useCallback(async () => {
    if (isLoading) return; const np = currentPage + 1; setIsLoading(true);
    try { const d = await clientSearch(buildParams(getEffectiveQuery(), np * 20, 20, sortBy, categoryId)); setPapers((prev) => { const ids = new Set(prev.map(p => p.id)); return [...prev, ...(d.papers || []).filter((p: Paper) => !ids.has(p.id))]; }); setTotalResults(d.totalResults || totalResults); setCurrentPage(np); }
    catch { setError('Network error.'); } finally { setIsLoading(false); }
  }, [isLoading, currentPage, getEffectiveQuery, sortBy, categoryId, totalResults, buildParams]);

  const handleSortChange = useCallback(async (ns: 'relevance' | 'newest' | 'citations') => {
    setSortBy(ns); if (!hasSearched) return; setIsLoading(true); setError(null); setCurrentPage(0);
    try { const d = await clientSearch(buildParams(getEffectiveQuery(), 0, 20, ns, categoryId)); setPapers(d.papers || []); setTotalResults(d.totalResults || 0); }
    catch {} finally { setIsLoading(false); }
  }, [hasSearched, getEffectiveQuery, categoryId, buildParams]);

  const handleSync = useCallback(async () => {
    setIsSyncing(true); setError(null);
    try {
      const catArxiv = categoryId ? getCategoryById(categoryId)?.arXivCategories[0] : undefined;
      const d = await clientLatest({ max: 20, category: catArxiv });
      if (d.papers && d.papers.length > 0) { setPapers(d.papers); setTotalResults(d.totalResults || d.papers.length); setHasSearched(true); setView(view === 'home' ? 'search' : view); setQuery('Latest Submissions'); setCurrentPage(0); }
      else setError('No new papers found.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Sync failed.'); } finally { setIsSyncing(false); }
  }, [categoryId, view]);

  const handleReset = useCallback(() => { setView('home'); setQuery(''); setCategoryId(null); setPapers([]); setTotalResults(0); setError(null); setIsLoading(false); setHasSearched(false); setCurrentPage(0); }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Header onReset={handleReset} onSync={handleSync} isSyncing={isSyncing} onOpenWatchlist={() => setWatchlistOpen(true)} />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          {view === 'home' && (
            <motion.div key="home" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.3 }} className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
              <div className="mb-10 text-center">
                <motion.h2 initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mb-2 text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">Free Physics Research Engine</motion.h2>
                <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mb-8 text-sm text-muted-foreground sm:text-base">Search millions of physics papers from arXiv, INSPIRE-HEP, and CORE \u2014 completely free</motion.p>
                <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }} className="mb-6"><SearchBar onSearch={handleSearch} isLoading={isLoading} /></motion.div>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }} className="mb-6">
                  <Button variant="outline" size="sm" onClick={handleSync} disabled={isSyncing} className="gap-1.5 text-xs cursor-pointer"><Sparkles className={\`h-3.5 w-3.5 \${isSyncing ? 'animate-spin' : ''}\`} />{isSyncing ? 'Fetching latest...' : 'Browse latest submissions'}</Button>
                </motion.div>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="flex flex-wrap items-center justify-center gap-2">
                  <span className="flex items-center gap-1 text-xs text-muted-foreground"><TrendingUp className="h-3 w-3" /> Popular:</span>
                  {POPULAR_SEARCHES.map(term => <Button key={term} variant="outline" size="sm" className="h-7 rounded-full text-xs font-normal px-3 cursor-pointer" onClick={() => handleSearch(term)}>{term}</Button>)}
                </motion.div>
              </div>
              <div className="mb-8"><div className="mb-4 flex items-center gap-2"><BookOpen className="h-4.5 w-4.5 text-muted-foreground" /><h3 className="text-base font-semibold sm:text-lg">Browse by Category</h3></div><CategoryCards onCategorySelect={handleCategorySelect} /></div>
              <div className="mb-8"><ExternalSources /></div>
            </motion.div>
          )}
          {(view === 'search' || view === 'category') && (
            <motion.div key={view === 'search' ? 'search' : \`cat-\${categoryId}\`} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.3 }} className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
              <div className="mb-6"><SearchBar onSearch={handleSearch} initialQuery={query === 'Latest Submissions' ? '' : query} isLoading={isLoading} /></div>
              {view === 'category' && categoryId && (() => { const c = getCategoryById(categoryId); return c ? <div className="mb-4 flex items-center gap-2"><span className="text-xl">{c.icon}</span><h2 className="text-lg font-semibold">{c.name}</h2></div> : null; })()}
              {view === 'search' && query && <p className="mb-2 text-sm text-muted-foreground">Results for <span className="font-medium text-foreground">&ldquo;{query}&rdquo;</span></p>}
              {error && <div className="mb-4 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{error}</div>}
              {isLoading && papers.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 gap-3"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /><p className="text-sm text-muted-foreground">Searching across arXiv, INSPIRE-HEP &amp; CORE...</p></div>
              ) : (
                <PaperList papers={papers} isLoading={isLoading} hasMore={papers.length < totalResults} onLoadMore={handleLoadMore} totalResults={totalResults} sortBy={sortBy} onSortChange={handleSortChange} />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      <Footer />
      <WatchlistDrawer open={watchlistOpen} onOpenChange={setWatchlistOpen} />
    </div>
  );
}
`);

// ─── DONE! ───────────────────────────────────────────────────────────────────
console.log('');
console.log('\u269B\uFE0F  Physics Research Engine \u2014 Setup Complete!');
console.log('\u2501'.repeat(50));
console.log(`  \u2705 ${count} files created successfully!\n`);
console.log('Next steps:');
console.log('  1. npm run dev           \u2192 Test at http://localhost:3000');
console.log('  2. Edit next.config.ts   \u2192 Uncomment output & basePath for GitHub Pages');
console.log('  3. npm run build         \u2192 Build static site');
console.log('  4. npx gh-pages -d out   \u2192 Deploy to GitHub Pages');
console.log('');

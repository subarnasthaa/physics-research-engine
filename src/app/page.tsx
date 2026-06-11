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
import {
  TrendingUp, BookOpen, Loader2, Sparkles,
  ChevronDown, ChevronRight,
  Search, Database, ArrowUpDown, BookmarkCheck,
  Download, RefreshCw, Globe, Server, GitBranch,
  Terminal, Package, FileCode, FolderTree, Layers,
  Zap, Shield, Clock, Users
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';

// ═══════════════════════════════════════════════════════════════════════════
//  DEPLOY GUIDE COMPONENT
// ═══════════════════════════════════════════════════════════════════════════

function DeployGuide() {
  const [openSections, setOpenSections] = useState<Set<string>>(new Set(['architecture']));

  const toggle = (id: string) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const isOpen = (id: string) => openSections.has(id);

  return (
    <div className="rounded-xl border border-border/60 bg-muted/20 overflow-hidden">
      <div className="bg-muted/40 px-5 py-4 border-b border-border/40">
        <h3 className="text-base font-semibold flex items-center gap-2">
          <Layers className="h-4.5 w-4.5 text-primary" />
          How It Works &amp; Deploy Guide
        </h3>
        <p className="mt-1 text-xs text-muted-foreground">
          Architecture overview, folder structure, local run, and GitHub + Vercel deployment
        </p>
      </div>

      <ScrollArea className="max-h-[600px]">
        <div className="divide-y divide-border/40">

          {/* ── Section 1: Architecture ── */}
          <Section id="architecture" title="Architecture Overview" icon={<Database className="h-4 w-4" />} isOpen={isOpen} toggle={toggle}>
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground leading-relaxed">
                The app is a <strong className="text-foreground">Next.js 16</strong> application that aggregates papers
                from multiple free academic APIs in parallel, then deduplicates and ranks results.
              </p>

              <div className="grid gap-3 sm:grid-cols-2">
                <FlowCard
                  icon={<Search className="h-5 w-5 text-primary" />}
                  title="1. User Searches"
                  description="Type a query, pick a category, or click Sync for latest papers. The search bar auto-suggests topic expansions (e.g., 'quantum' → 'quantum field theory', 'quantum entanglement')."
                />
                <FlowCard
                  icon={<Server className="h-5 w-5 text-emerald-600" />}
                  title="2. API Routes (Backend)"
                  description="Next.js route handlers proxy requests to arXiv (XML API), INSPIRE-HEP (JSON API), and CORE (v3 API) in parallel using Promise.allSettled for graceful degradation."
                />
                <FlowCard
                  icon={<ArrowUpDown className="h-5 w-5 text-amber-600" />}
                  title="3. Deduplicate & Rank"
                  description="Titles are normalized (lowercase, strip punctuation) to merge duplicates across sources. Results sorted by relevance, newest, or citations."
                />
                <FlowCard
                  icon={<Globe className="h-5 w-5 text-purple-600" />}
                  title="4. Display & Actions"
                  description="Papers shown with infinite scroll. Each card has: Watch (bookmark), Open PDF, Download PDF. Watchlist persisted in localStorage via Zustand."
                />
              </div>

              <Card className="bg-background/50 border-border/40">
                <CardContent className="p-4">
                  <h4 className="text-xs font-semibold mb-2 flex items-center gap-1.5">
                    <Zap className="h-3.5 w-3.5 text-amber-500" />
                    API Endpoints
                  </h4>
                  <div className="space-y-1.5 text-xs font-mono text-muted-foreground">
                    <CodeRow label="GET" path="/api/search?q=...&sort=...&category=..." desc="Unified multi-source search" />
                    <CodeRow label="GET" path="/api/latest?max=20&category=..." desc="Sync newest submissions" />
                    <CodeRow label="GET" path="/api/suggestions?q=..." desc="Topic expansion suggestions" />
                    <CodeRow label="GET" path="/api/download-pdf?url=..." desc="Proxy download PDF" />
                    <CodeRow label="GET" path="/api/arxiv?q=..." desc="arXiv direct search" />
                    <CodeRow label="GET" path="/api/inspire?q=..." desc="INSPIRE-HEP direct search" />
                    <CodeRow label="GET" path="/api/core?q=..." desc="CORE direct search" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </Section>

          {/* ── Section 2: Folder Structure ── */}
          <Section id="structure" title="Folder Structure" icon={<FolderTree className="h-4 w-4" />} isOpen={isOpen} toggle={toggle}>
            <div className="grid gap-4 sm:grid-cols-2">
              <FileBlock title="Frontend" files={[
                ['src/app/page.tsx', 'Main page — home/search/category views'],
                ['src/app/layout.tsx', 'Root layout, theme provider, SEO'],
                ['src/components/', 'UI components (PaperCard, SearchBar, etc.)'],
                ['src/store/watchlist.ts', 'Zustand store for watchlist'],
                ['src/types/paper.ts', 'TypeScript type definitions'],
              ]} />
              <FileBlock title="Backend" files={[
                ['src/app/api/search/route.ts', 'Unified search (aggregates 3 sources)'],
                ['src/app/api/latest/route.ts', 'Latest papers (Sync button)'],
                ['src/app/api/download-pdf/route.ts', 'PDF download proxy'],
                ['src/lib/api-fetchers.ts', 'Shared API call functions + parsers'],
                ['src/lib/search-utils.ts', 'Dedup, ranking, topic suggestions'],
                ['src/lib/categories.ts', '13 physics categories config'],
              ]} />
            </div>
          </Section>

          {/* ── Section 3: Tech Stack ── */}
          <Section id="stack" title="Tech Stack" icon={<Package className="h-4 w-4" />} isOpen={isOpen} toggle={toggle}>
            <div className="grid gap-2 sm:grid-cols-3 text-xs">
              <TechBadge label="Next.js 16" desc="App Router, Route Handlers" />
              <TechBadge label="TypeScript 5" desc="Strict typing" />
              <TechBadge label="Tailwind CSS 4" desc="Utility-first styling" />
              <TechBadge label="shadcn/ui" desc="Component library" />
              <TechBadge label="Framer Motion" desc="Animations" />
              <TechBadge label="Zustand" desc="State management" />
              <TechBadge label="next-themes" desc="Dark/light mode" />
              <TechBadge label="Lucide Icons" desc="Icon set" />
              <TechBadge label="0 Database" desc="No DB needed!" />
            </div>
          </Section>

          {/* ── Section 4: Run Locally ── */}
          <Section id="local" title="Run Locally" icon={<Terminal className="h-4 w-4" />} isOpen={isOpen} toggle={toggle}>
            <div className="space-y-3">
              <p className="text-xs text-muted-foreground">Requirements: Node.js 18+ (or Bun), Git</p>
              <CodeBlock
                steps={[
                  { cmd: '# Clone your repo from GitHub', comment: true },
                  { cmd: 'git clone https://github.com/YOUR_USERNAME/physics-research-engine.git', comment: false },
                  { cmd: 'cd physics-research-engine', comment: false },
                  { cmd: '', comment: false },
                  { cmd: '# Install dependencies', comment: true },
                  { cmd: 'npm install    # or: bun install', comment: false },
                  { cmd: '', comment: false },
                  { cmd: '# Start development server', comment: true },
                  { cmd: 'npm run dev    # or: bun run dev', comment: false },
                  { cmd: '', comment: false },
                  { cmd: '# Open http://localhost:3000', comment: true },
                ]}
              />
            </div>
          </Section>

          {/* ── Section 5: Deploy to GitHub ── */}
          <Section id="github" title="Deploy to GitHub" icon={<GitBranch className="h-4 w-4" />} isOpen={isOpen} toggle={toggle}>
            <div className="space-y-3">
              <p className="text-xs text-muted-foreground">
                Push your code to GitHub so it&apos;s version-controlled and ready for Vercel deployment.
              </p>
              <CodeBlock
                steps={[
                  { cmd: '# Initialize git (if not already)', comment: true },
                  { cmd: 'git init', comment: false },
                  { cmd: '', comment: false },
                  { cmd: '# Create .gitignore', comment: true },
                  { cmd: 'echo "node_modules/\n.next/\n*.log\n.env.local" > .gitignore', comment: false },
                  { cmd: '', comment: false },
                  { cmd: '# Add all files and commit', comment: true },
                  { cmd: 'git add .', comment: false },
                  { cmd: 'git commit -m "Initial commit: Physics Research Engine"', comment: false },
                  { cmd: '', comment: false },
                  { cmd: '# Create repo on GitHub, then push', comment: true },
                  { cmd: 'git remote add origin https://github.com/YOUR_USERNAME/physics-research-engine.git', comment: false },
                  { cmd: 'git branch -M main', comment: false },
                  { cmd: 'git push -u origin main', comment: false },
                ]}
              />
            </div>
          </Section>

          {/* ── Section 6: Deploy to Vercel ── */}
          <Section id="vercel" title="Deploy to Vercel (Free)" icon={<Globe className="h-4 w-4" />} isOpen={isOpen} toggle={toggle}>
            <div className="space-y-4">
              <p className="text-xs text-muted-foreground leading-relaxed">
                Vercel offers free hosting for Next.js apps with automatic HTTPS, CI/CD, and global CDN.
                Deploy in under 2 minutes:
              </p>
              <div className="space-y-3">
                <StepCard num={1} title="Go to vercel.com" description="Sign up with your GitHub account (free). No credit card needed." />
                <StepCard num={2} title="Import Repository" description='Click "New Project" → Select your GitHub repo "physics-research-engine"' />
                <StepCard num={3} title="Configure" description={'Vercel auto-detects Next.js. No special config needed. Click "Deploy".'} />
                <StepCard num={4} title="Done!" description="Your site is live at https://physics-research-engine.vercel.app" />
              </div>
              <Card className="bg-background/50 border-border/40">
                <CardContent className="p-4">
                  <h4 className="text-xs font-semibold mb-2 flex items-center gap-1.5">
                    <Shield className="h-3.5 w-3.5 text-green-500" />
                    Why This Works
                  </h4>
                  <ul className="space-y-1 text-xs text-muted-foreground">
                    <li className="flex items-start gap-1.5"><span className="text-green-500">✓</span> No database — uses free public APIs (arXiv, INSPIRE, CORE)</li>
                    <li className="flex items-start gap-1.5"><span className="text-green-500">✓</span> No authentication — no login, no user data</li>
                    <li className="flex items-start gap-1.5"><span className="text-green-500">✓</span> No environment variables needed — all APIs are public</li>
                    <li className="flex items-start gap-1.5"><span className="text-green-500">✓</span> Watchlist stored in browser localStorage — zero server state</li>
                    <li className="flex items-start gap-1.5"><span className="text-green-500">✓</span> Serverless API routes — works on Vercel&apos;s edge functions</li>
                    <li className="flex items-start gap-1.5"><span className="text-green-500">✓</span> Automatic HTTPS + global CDN included free</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </Section>

          {/* ── Section 7: Performance Tips ── */}
          <Section id="tips" title="Performance & Optimization Tips" icon={<Clock className="h-4 w-4" />} isOpen={isOpen} toggle={toggle}>
            <div className="space-y-3 text-xs text-muted-foreground">
              <OptTip title="API Timeouts" desc="Currently: arXiv 8s, INSPIRE 8s, CORE 5s. CORE is often rate-limited — graceful degradation means you still get results from arXiv + INSPIRE." />
              <OptTip title="Deduplication" desc="Papers are deduplicated by normalized title matching. A paper appearing in both arXiv and INSPIRE is shown once with combined metadata." />
              <OptTip title="Infinite Scroll" desc="Uses IntersectionObserver with 400px rootMargin to pre-load next page before user reaches the bottom." />
              <OptTip title="Search Debounce" desc="Suggestions are debounced at 300ms to avoid excessive API calls while typing." />
              <OptTip title="Client-Side Caching" desc="Watchlist is persisted in localStorage via Zustand's persist middleware — no server needed." />
              <OptTip title="Next.js Caching" desc="API routes use Cache-Control headers. Vercel's CDN caches responses at the edge automatically." />
            </div>
          </Section>

          {/* ── Section 8: Feature Summary ── */}
          <Section id="features" title="Feature Summary" icon={<Users className="h-4 w-4" />} isOpen={isOpen} toggle={toggle}>
            <div className="grid gap-2 sm:grid-cols-2 text-xs">
              <FeatureRow icon={<Search />} label="Unified multi-source search (arXiv + INSPIRE + CORE)" />
              <FeatureRow icon={<RefreshCw />} label="Sync button — fetch newest submissions" />
              <FeatureRow icon={<BookmarkCheck />} label="Watchlist — bookmark papers (localStorage)" />
              <FeatureRow icon={<Download />} label="Download PDF directly to device" />
              <FeatureRow icon={<FileCode />} label="13 physics category browsing" />
              <FeatureRow icon={<Sparkles />} label="Topic expansion suggestions" />
              <FeatureRow icon={<ArrowUpDown />} label="Sort by relevance / newest / citations" />
              <FeatureRow icon={<Shield />} label="Dark / light mode toggle" />
              <FeatureRow icon={<Zap />} label="Debounced search (300ms)" />
              <FeatureRow icon={<Clock />} label="Infinite scroll pagination" />
              <FeatureRow icon={<Database />} label="Smart deduplication across sources" />
              <FeatureRow icon={<Terminal />} label="100% free — no login, no paywall" />
            </div>
          </Section>

        </div>
      </ScrollArea>
    </div>
  );
}

// ─── Sub-components ──────────────────────────────────────────────────────

function Section({ id, title, icon, isOpen, toggle, children }: {
  id: string; title: string; icon: React.ReactNode; isOpen: (id: string) => boolean; toggle: (id: string) => void; children: React.ReactNode;
}) {
  return (
    <div>
      <button
        onClick={() => toggle(id)}
        className="flex w-full items-center gap-2 px-5 py-3 text-sm font-medium text-foreground hover:bg-muted/40 transition-colors cursor-pointer"
      >
        {isOpen(id) ? <ChevronDown className="h-3.5 w-3.5 shrink-0" /> : <ChevronRight className="h-3.5 w-3.5 shrink-0" />}
        {icon}
        {title}
      </button>
      {isOpen(id) && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="px-5 pb-4 pt-1"
        >
          {children}
        </motion.div>
      )}
    </div>
  );
}

function FlowCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <Card className="bg-background/50 border-border/40">
      <CardContent className="p-3 gap-2.5">
        <div className="flex items-center gap-2">
          {icon}
          <h4 className="text-xs font-semibold">{title}</h4>
        </div>
        <p className="text-[11px] text-muted-foreground leading-relaxed">{description}</p>
      </CardContent>
    </Card>
  );
}

function CodeRow({ label, path, desc }: { label: string; path: string; desc: string }) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <Badge variant="outline" className="text-[10px] px-1.5 py-0 font-mono shrink-0">{label}</Badge>
      <code className="text-[11px] font-mono text-foreground/80">{path}</code>
      <span className="text-muted-foreground/60">— {desc}</span>
    </div>
  );
}

function FileBlock({ title, files }: { title: string; files: [string, string][] }) {
  return (
    <Card className="bg-background/50 border-border/40">
      <CardContent className="p-3">
        <h4 className="text-xs font-semibold mb-2">{title}</h4>
        <div className="space-y-1">
          {files.map(([path, desc]) => (
            <div key={path} className="text-[11px]">
              <code className="font-mono text-foreground/80">{path}</code>
              <span className="text-muted-foreground/60 ml-1.5">— {desc}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function TechBadge({ label, desc }: { label: string; desc: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-border/40 bg-background/50 px-3 py-2">
      <span className="text-xs font-semibold text-foreground">{label}</span>
      <span className="text-[11px] text-muted-foreground">{desc}</span>
    </div>
  );
}

function CodeBlock({ steps }: { steps: { cmd: string; comment: boolean }[] }) {
  return (
    <pre className="overflow-x-auto rounded-lg bg-zinc-950 p-4 text-[11px] font-mono text-zinc-300 leading-relaxed">
      {steps.map((step, i) => (
        <div key={i} className={step.comment ? 'text-zinc-500' : ''}>
          {step.cmd || '\u00A0'}
        </div>
      ))}
    </pre>
  );
}

function StepCard({ num, title, description }: { num: number; title: string; description: string }) {
  return (
    <div className="flex gap-3">
      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
        {num}
      </div>
      <div>
        <h4 className="text-xs font-semibold">{title}</h4>
        <p className="text-[11px] text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

function OptTip({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="rounded-lg bg-background/50 border border-border/40 px-3 py-2.5">
      <span className="text-xs font-medium text-foreground">{title}: </span>
      <span className="text-[11px] text-muted-foreground">{desc}</span>
    </div>
  );
}

function FeatureRow({ icon: Icon, label }: { icon: React.ComponentType<{ className?: string }>; label: string }) {
  return (
    <div className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-muted/30">
      <Icon className="h-3.5 w-3.5 text-primary shrink-0" />
      <span className="text-muted-foreground">{label}</span>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════
//  MAIN PAGE
// ═══════════════════════════════════════════════════════════════════════════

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
    searchQuery: string, start: number, max: number, sort: string, catId?: string | null,
  ): URLSearchParams => {
    const params = new URLSearchParams({ q: searchQuery, start: String(start), max: String(max), sort });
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
    setQuery(searchQuery); setView('search'); setCategoryId(null);
    setHasSearched(true); setIsLoading(true); setError(null);
    setPapers([]); setCurrentPage(0);
    try {
      const params = buildSearchParams(searchQuery, 0, 20, sortBy);
      const res = await fetch(`/api/search?${params}`);
      if (!res.ok) throw new Error(`Search failed (${res.status})`);
      const data = await res.json();
      setPapers(data.papers || []); setTotalResults(data.totalResults || 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed. Please try again.');
    } finally { setIsLoading(false); }
  }, [sortBy, buildSearchParams]);

  const handleCategorySelect = useCallback(async (catId: string) => {
    const cat = getCategoryById(catId);
    if (!cat) return;
    setCategoryId(catId); setView('category'); setQuery(cat.name);
    setHasSearched(true); setIsLoading(true); setError(null);
    setPapers([]); setCurrentPage(0);
    try {
      const params = buildSearchParams(cat.inspireQuery, 0, 20, 'newest', catId);
      const res = await fetch(`/api/search?${params}`);
      if (!res.ok) throw new Error(`Failed to load papers for ${cat.name}`);
      const data = await res.json();
      setPapers(data.papers || []); setTotalResults(data.totalResults || 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load category papers.');
    } finally { setIsLoading(false); }
  }, [buildSearchParams]);

  const handleLoadMore = useCallback(async () => {
    if (isLoading) return;
    const nextPage = currentPage + 1;
    setIsLoading(true);
    try {
      const params = buildSearchParams(getEffectiveQuery(), nextPage * 20, 20, sortBy, categoryId);
      const res = await fetch(`/api/search?${params}`);
      if (res.ok) {
        const data = await res.json();
        setPapers((prev) => {
          const ids = new Set(prev.map((p) => p.id));
          return [...prev, ...(data.papers || []).filter((p: Paper) => !ids.has(p.id))];
        });
        setTotalResults(data.totalResults || totalResults);
        setCurrentPage(nextPage);
      } else setError('Failed to load more results.');
    } catch { setError('Network error.'); } finally { setIsLoading(false); }
  }, [isLoading, currentPage, getEffectiveQuery, sortBy, categoryId, totalResults, buildSearchParams]);

  const handleSortChange = useCallback(async (newSort: 'relevance' | 'newest' | 'citations') => {
    setSortBy(newSort); if (!hasSearched) return;
    setIsLoading(true); setError(null); setCurrentPage(0);
    try {
      const params = buildSearchParams(getEffectiveQuery(), 0, 20, newSort, categoryId);
      const res = await fetch(`/api/search?${params}`);
      if (res.ok) { const data = await res.json(); setPapers(data.papers || []); setTotalResults(data.totalResults || 0); }
    } catch {} finally { setIsLoading(false); }
  }, [hasSearched, getEffectiveQuery, categoryId, buildSearchParams]);

  const handleSync = useCallback(async () => {
    setIsSyncing(true); setError(null);
    try {
      const catParam = categoryId ? `&category=${getCategoryById(categoryId)?.arXivCategories[0] || ''}` : '';
      const res = await fetch(`/api/latest?max=20${catParam}`);
      if (!res.ok) throw new Error(`Sync failed (${res.status})`);
      const data = await res.json();
      if (data.papers && data.papers.length > 0) {
        setPapers(data.papers); setTotalResults(data.totalResults || data.papers.length);
        setHasSearched(true); setView(view === 'home' ? 'search' : view);
        setQuery('Latest Submissions'); setCurrentPage(0);
      } else setError('No new papers found. Try again later.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sync failed.');
    } finally { setIsSyncing(false); }
  }, [categoryId, view]);

  const handleReset = useCallback(() => {
    setView('home'); setQuery(''); setCategoryId(null);
    setPapers([]); setTotalResults(0); setError(null);
    setIsLoading(false); setHasSearched(false); setCurrentPage(0);
  }, []);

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
          {view === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3 }}
              className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12"
            >
              {/* Hero */}
              <div className="mb-10 text-center">
                <motion.h2 initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.4 }}
                  className="mb-2 text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
                  Free Physics Research Engine
                </motion.h2>
                <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.4 }}
                  className="mb-8 text-sm text-muted-foreground sm:text-base">
                  Search millions of physics papers from arXiv, INSPIRE-HEP, and CORE — completely free
                </motion.p>

                <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3, duration: 0.4 }} className="mb-6">
                  <SearchBar onSearch={handleSearch} isLoading={isLoading} />
                </motion.div>

                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35, duration: 0.4 }} className="mb-6">
                  <Button variant="outline" size="sm" onClick={handleSync} disabled={isSyncing}
                    className="gap-1.5 text-xs cursor-pointer">
                    <Sparkles className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
                    {isSyncing ? 'Fetching latest...' : 'Browse latest submissions'}
                  </Button>
                </motion.div>

                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.4 }}
                  className="flex flex-wrap items-center justify-center gap-2">
                  <span className="flex items-center gap-1 text-xs text-muted-foreground"><TrendingUp className="h-3 w-3" /> Popular:</span>
                  {POPULAR_SEARCHES.map((term) => (
                    <Button key={term} variant="outline" size="sm"
                      className="h-7 rounded-full text-xs font-normal px-3 cursor-pointer"
                      onClick={() => handleSearch(term)}>{term}</Button>
                  ))}
                </motion.div>
              </div>

              {/* Categories */}
              <div className="mb-8">
                <div className="mb-4 flex items-center gap-2">
                  <BookOpen className="h-4.5 w-4.5 text-muted-foreground" />
                  <h3 className="text-base font-semibold sm:text-lg">Browse by Category</h3>
                </div>
                <CategoryCards onCategorySelect={handleCategorySelect} />
              </div>

              {/* Deploy Guide */}
              <div className="mb-8">
                <DeployGuide />
              </div>
            </motion.div>
          )}

          {(view === 'search' || view === 'category') && (
            <motion.div
              key={view === 'search' ? 'search' : `category-${categoryId}`}
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.3 }}
              className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8"
            >
              <div className="mb-6">
                <SearchBar onSearch={handleSearch} initialQuery={query === 'Latest Submissions' ? '' : query} isLoading={isLoading} />
              </div>

              {view === 'category' && categoryId && (() => {
                const cat = getCategoryById(categoryId);
                return cat ? (
                  <div className="mb-4 flex items-center gap-2">
                    <span className="text-xl">{cat.icon}</span>
                    <h2 className="text-lg font-semibold">{cat.name}</h2>
                  </div>
                ) : null;
              })()}

              {view === 'search' && query && (
                <p className="mb-2 text-sm text-muted-foreground">
                  Results for <span className="font-medium text-foreground">&ldquo;{query}&rdquo;</span>
                </p>
              )}

              {error && (
                <div className="mb-4 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{error}</div>
              )}

              {isLoading && papers.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 gap-3">
                  <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    {view === 'category' ? 'Loading papers...' : 'Searching across arXiv, INSPIRE-HEP & CORE...'}
                  </p>
                </div>
              ) : (
                <PaperList papers={papers} isLoading={isLoading} hasMore={papers.length < totalResults}
                  onLoadMore={handleLoadMore} totalResults={totalResults} sortBy={sortBy} onSortChange={handleSortChange} />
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

'use client';

import { useState, useCallback } from 'react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { SearchBar } from '@/components/SearchBar';
import { CategoryCards } from '@/components/CategoryCards';
import { PaperList } from '@/components/PaperList';
import { WatchlistDrawer } from '@/components/WatchlistDrawer';
import { SettingsDrawer } from '@/components/SettingsDrawer';
import { CollectionsDrawer } from '@/components/CollectionsDrawer';
import { AdvancedFilters } from '@/components/AdvancedFilters';
import { BibTeXExport } from '@/components/BibTeXExport';
import AIRecommendations from '@/components/AIRecommendations';
import TrendAnalysis from '@/components/TrendAnalysis';
import { ReadingMode } from '@/components/ReadingMode';
import AIChat from '@/components/AIChat';
import AISummarizer from '@/components/AISummarizer';
import { CitationGraph } from '@/components/CitationGraph';
import { WeeklyDigest } from '@/components/WeeklyDigest';
import { getCategoryById } from '@/lib/categories';
import { clientSearch, clientLatest } from '@/lib/client-api';
import { ExternalSources } from '@/components/ExternalSources';
import { POPULAR_SEARCHES } from '@/lib/search-utils';
import type { Paper, ViewMode } from '@/types/paper';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp, BookOpen, Loader2, Sparkles,
  ChevronDown, ChevronRight,
  Search, Database, ArrowUpDown, BookmarkCheck,
  Download, RefreshCw, Globe, Server, GitBranch,
  Terminal, Package, FileCode, FolderTree, Layers,
  Zap, Shield, Clock, Users, ExternalLink,
  Brain, Network, FileText, Rss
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
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const toggle = (id: string) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const isOpen = (id: string) => openSections.has(id);

  const copyCode = (id: string, code: string) => {
    navigator.clipboard.writeText(code).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="rounded-xl border border-border/60 bg-muted/20 overflow-hidden">
      <div className="bg-muted/40 px-5 py-4 border-b border-border/40">
        <h3 className="text-base font-semibold flex items-center gap-2">
          <Layers className="h-4.5 w-4.5 text-primary" />
          How It Works &amp; GitHub Pages Deploy Guide
        </h3>
        <p className="mt-1 text-xs text-muted-foreground">
          Architecture, folder structure, local run, and step-by-step GitHub Pages deployment
        </p>
      </div>

      <ScrollArea className="max-h-[700px]">
        <div className="divide-y divide-border/40">

          {/* ── Section 1: Architecture ── */}
          <Section id="architecture" title="Architecture Overview" icon={<Database className="h-4 w-4" />} isOpen={isOpen} toggle={toggle}>
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground leading-relaxed">
                This is a <strong className="text-foreground">100% static site</strong> (Next.js Static Export). No server, no database — all API calls happen directly in the browser.
                Deploy it to <strong className="text-foreground">GitHub Pages</strong> for free hosting.
              </p>

              <div className="grid gap-3 sm:grid-cols-2">
                <FlowCard
                  icon={<Search className="h-5 w-5 text-primary" />}
                  title="1. User Searches"
                  description="Type a query, pick a category, or click Sync for latest papers. The search bar auto-suggests topic expansions (e.g., 'quantum' → 'quantum field theory')."
                />
                <FlowCard
                  icon={<Globe className="h-5 w-5 text-emerald-600" />}
                  title="2. Browser Calls APIs Directly"
                  description="No server proxy needed. Browser fetches arXiv (via CORS proxy), INSPIRE-HEP (direct CORS), and CORE (direct) in parallel using Promise.allSettled."
                />
                <FlowCard
                  icon={<ArrowUpDown className="h-5 w-5 text-amber-600" />}
                  title="3. Deduplicate &amp; Rank"
                  description="Titles normalized (lowercase, strip punctuation) to merge duplicates across sources. Sorted by relevance, newest, or citations."
                />
                <FlowCard
                  icon={<Server className="h-5 w-5 text-purple-600" />}
                  title="4. Static Export"
                  description="Next.js output: 'export' generates pure HTML/CSS/JS. Deployed as static files to GitHub Pages, Netlify, or any static host."
                />
              </div>

              <Card className="bg-background/50 border-border/40">
                <CardContent className="p-4">
                  <h4 className="text-xs font-semibold mb-2 flex items-center gap-1.5">
                    <Zap className="h-3.5 w-3.5 text-amber-500" />
                    External APIs Called Directly from Browser
                  </h4>
                  <div className="space-y-1.5 text-xs font-mono text-muted-foreground">
                    <CodeRow label="arXiv" path="export.arxiv.org/api/query" desc="Physics preprints (via CORS proxy)" />
                    <CodeRow label="INSPIRE" path="inspirehep.net/api/literature" desc="HEP literature (native CORS)" />
                    <CodeRow label="CORE" path="api.core.ac.uk/v3/search/works" desc="Open access papers (native CORS)" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </Section>

          {/* ── Section 2: Folder Structure ── */}
          <Section id="structure" title="Folder Structure" icon={<FolderTree className="h-4 w-4" />} isOpen={isOpen} toggle={toggle}>
            <div className="grid gap-4 sm:grid-cols-2">
              <FileBlock title="Frontend (Pages & Components)" files={[
                ['src/app/page.tsx', 'Main page — home/search/category views'],
                ['src/app/layout.tsx', 'Root layout, theme provider, SEO'],
                ['src/components/', 'UI: PaperCard, SearchBar, Header, Footer...'],
                ['src/components/ExternalSources.tsx', 'External paper source links'],
              ]} />
              <FileBlock title="Client-Side Logic" files={[
                ['src/lib/client-api.ts', 'Browser API calls (arXiv/INSPIRE/CORE)'],
                ['src/lib/search-utils.ts', 'Dedup, ranking, topic suggestions'],
                ['src/lib/categories.ts', '13 physics categories config'],
                ['src/store/watchlist.ts', 'Zustand + localStorage watchlist'],
                ['src/types/paper.ts', 'TypeScript type definitions'],
                ['next.config.ts', 'Static export + basePath config'],
              ]} />
            </div>
          </Section>

          {/* ── Section 3: Tech Stack ── */}
          <Section id="stack" title="Tech Stack" icon={<Package className="h-4 w-4" />} isOpen={isOpen} toggle={toggle}>
            <div className="grid gap-2 sm:grid-cols-3 text-xs">
              <TechBadge label="Next.js 16" desc="Static Export (output: export)" />
              <TechBadge label="TypeScript 5" desc="Strict typing" />
              <TechBadge label="Tailwind CSS 4" desc="Utility-first styling" />
              <TechBadge label="shadcn/ui" desc="Component library" />
              <TechBadge label="Framer Motion" desc="Animations" />
              <TechBadge label="Zustand" desc="State + localStorage" />
              <TechBadge label="next-themes" desc="Dark/light mode" />
              <TechBadge label="Lucide Icons" desc="Icon set" />
              <TechBadge label="0 Backend" desc="Pure static files!" />
            </div>
          </Section>

          {/* ── Section 4: Prerequisites ── */}
          <Section id="prereq" title="Prerequisites" icon={<Terminal className="h-4 w-4" />} isOpen={isOpen} toggle={toggle}>
            <div className="space-y-3">
              <p className="text-xs text-muted-foreground">Before you start, make sure you have these:</p>
              <div className="grid gap-2 sm:grid-cols-3">
                <div className="rounded-lg border border-border/40 bg-background/50 px-3 py-2.5 text-xs">
                  <span className="font-semibold text-foreground">Git</span>
                  <span className="text-muted-foreground ml-1">— version control</span>
                  <div className="mt-1 font-mono text-[11px] text-muted-foreground">git --version</div>
                </div>
                <div className="rounded-lg border border-border/40 bg-background/50 px-3 py-2.5 text-xs">
                  <span className="font-semibold text-foreground">Node.js 18+</span>
                  <span className="text-muted-foreground ml-1">or Bun</span>
                  <div className="mt-1 font-mono text-[11px] text-muted-foreground">node --version</div>
                </div>
                <div className="rounded-lg border border-border/40 bg-background/50 px-3 py-2.5 text-xs">
                  <span className="font-semibold text-foreground">GitHub Account</span>
                  <span className="text-muted-foreground ml-1">— free</span>
                  <div className="mt-1 font-mono text-[11px] text-muted-foreground">github.com/signup</div>
                </div>
              </div>
            </div>
          </Section>

          {/* ── Section 5: Step-by-Step GitHub Pages Deploy ── */}
          <Section id="github" title="Step-by-Step: Deploy to GitHub Pages (Free)" icon={<GitBranch className="h-4 w-4" />} isOpen={isOpen} toggle={toggle}>
            <div className="space-y-5">
              <p className="text-xs text-muted-foreground leading-relaxed">
                Follow these steps exactly. The whole process takes about 5 minutes.
              </p>

              {/* Step 1 */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">1</div>
                  <h4 className="text-sm font-semibold">Create GitHub Repository</h4>
                </div>
                <p className="text-xs text-muted-foreground ml-8">
                  Go to <a href="https://github.com/new" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2 hover:text-primary/80">github.com/new</a> and create a new repository.
                  Name it <code className="bg-muted px-1.5 py-0.5 rounded font-mono text-foreground">physics-research-engine</code>.
                  Choose <strong>Public</strong> (required for free GitHub Pages). Do NOT initialize with README.
                </p>
              </div>

              {/* Step 2 */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">2</div>
                  <h4 className="text-sm font-semibold">Push Your Code to GitHub</h4>
                </div>
                <div className="ml-8">
                  <CopyableCode id="push-code" copiedId={copiedId} onCopy={copyCode} code={`# Navigate to your project folder
cd physics-research-engine

# Initialize git (if not already)
git init
git add .
git commit -m "Initial commit: Physics Research Engine"

# Add your GitHub remote (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/physics-research-engine.git

# Push to GitHub
git branch -M main
git push -u origin main`} />
                </div>
              </div>

              {/* Step 3 */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">3</div>
                  <h4 className="text-sm font-semibold">Build the Static Site</h4>
                </div>
                <div className="ml-8">
                  <CopyableCode id="build-site" copiedId={copiedId} onCopy={copyCode} code={`# Install dependencies first (if not done)
npm install    # or: bun install

# Build static export
npm run build    # or: bun run build

# The output is in the 'out' folder
ls out/`} />
                  <p className="mt-2 text-xs text-muted-foreground">
                    This generates a pure <code className="bg-muted px-1.5 py-0.5 rounded font-mono">out/</code> folder with HTML, CSS, and JS files.
                  </p>
                </div>
              </div>

              {/* Step 4 */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">4</div>
                  <h4 className="text-sm font-semibold">Deploy the 'out' Folder</h4>
                </div>
                <div className="ml-8">
                  <p className="text-xs text-muted-foreground mb-2 font-medium">
                    Option A: Deploy to GitHub Pages from the <code className="bg-muted px-1.5 py-0.5 rounded font-mono">out</code> folder:
                  </p>
                  <CopyableCode id="deploy-ghpages" copiedId={copiedId} onCopy={copyCode} code={`# Install gh-pages package
npm install --save-dev gh-pages

# Deploy the out folder to GitHub Pages
npx gh-pages -d out

# Or add it to package.json scripts:
# "deploy": "gh-pages -d out"
# Then run: npm run deploy`} />
                  <p className="mt-2 text-xs text-muted-foreground">
                    This creates a <code className="bg-muted px-1.5 py-0.5 rounded font-mono">gh-pages</code> branch and deploys your static files.
                  </p>
                </div>
              </div>

              {/* Step 5 */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">5</div>
                  <h4 className="text-sm font-semibold">Enable GitHub Pages in Settings</h4>
                </div>
                <div className="ml-8 text-xs text-muted-foreground space-y-1.5">
                  <p>1. Go to your repo on GitHub → <strong>Settings</strong> tab</p>
                  <p>2. Click <strong>Pages</strong> in the left sidebar</p>
                  <p>3. Under <strong>Source</strong>, select <strong>Deploy from a branch</strong></p>
                  <p>4. Branch: select <code className="bg-muted px-1 py-0.5 rounded font-mono">gh-pages</code> / <code className="bg-muted px-1 py-0.5 rounded font-mono">/ (root)</code></p>
                  <p>5. Click <strong>Save</strong></p>
                  <p className="mt-2 font-medium text-foreground">
                    Your site will be live at: <br />
                    <code className="bg-primary/10 text-primary px-2 py-1 rounded font-mono mt-1 inline-block">
                      https://YOUR_USERNAME.github.io/physics-research-engine/
                    </code>
                  </p>
                </div>
              </div>

              {/* Alternative: GitHub Actions */}
              <div className="mt-4">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="h-4 w-4 text-amber-500" />
                  <h4 className="text-sm font-semibold">Bonus: Auto-Deploy with GitHub Actions</h4>
                </div>
                <p className="text-xs text-muted-foreground mb-2 ml-6">
                  Create <code className="bg-muted px-1.5 py-0.5 rounded font-mono">.github/workflows/deploy.yml</code> to auto-deploy on every push:
                </p>
                <div className="ml-6">
                  <CopyableCode id="github-actions" copiedId={copiedId} onCopy={copyCode} code={`name: Deploy to GitHub Pages

on:
  push:
    branches: [main]

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  build-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: out
      - uses: actions/deploy-pages@v4`} />
                </div>
              </div>

              {/* Why it works */}
              <Card className="bg-background/50 border-border/40">
                <CardContent className="p-4">
                  <h4 className="text-xs font-semibold mb-2 flex items-center gap-1.5">
                    <Shield className="h-3.5 w-3.5 text-green-500" />
                    Why This Works — Zero Server Needed
                  </h4>
                  <ul className="space-y-1 text-xs text-muted-foreground">
                    <li className="flex items-start gap-1.5"><span className="text-green-500">✓</span> <strong>No backend</strong> — all API calls are client-side (browser fetches directly)</li>
                    <li className="flex items-start gap-1.5"><span className="text-green-500">✓</span> <strong>arXiv</strong> via CORS proxy (corsproxy.io), <strong>INSPIRE</strong> &amp; <strong>CORE</strong> support CORS natively</li>
                    <li className="flex items-start gap-1.5"><span className="text-green-500">✓</span> <strong>Watchlist</strong> stored in browser localStorage — zero server state</li>
                    <li className="flex items-start gap-1.5"><span className="text-green-500">✓</span> <strong>Static export</strong> generates pure HTML/CSS/JS — host anywhere</li>
                    <li className="flex items-start gap-1.5"><span className="text-green-500">✓</span> <strong>100% free</strong> — GitHub Pages, no database, no paid APIs</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </Section>

          {/* ── Section 6: Run Locally ── */}
          <Section id="local" title="Run Locally (Development)" icon={<Terminal className="h-4 w-4" />} isOpen={isOpen} toggle={toggle}>
            <div className="space-y-3">
              <p className="text-xs text-muted-foreground">For development, run the dev server with hot-reload:</p>
              <CopyableCode id="run-local" copiedId={copiedId} onCopy={copyCode} code={`# Clone your repo
git clone https://github.com/YOUR_USERNAME/physics-research-engine.git
cd physics-research-engine

# Install dependencies
npm install    # or: bun install

# Start dev server (hot-reload enabled)
npm run dev    # or: bun run dev

# Open http://localhost:3000`} />
            </div>
          </Section>

          {/* ── Section 7: Alternative Hosts ── */}
          <Section id="alt-hosts" title="Alternative Free Hosting" icon={<Globe className="h-4 w-4" />} isOpen={isOpen} toggle={toggle}>
            <div className="space-y-3">
              <p className="text-xs text-muted-foreground leading-relaxed">
                Since this is a static site, you can deploy it anywhere that serves HTML files.
              </p>
              <div className="grid gap-2 sm:grid-cols-2 text-xs">
                <AltHost name="Netlify" url="https://netlify.com" desc="Drag & drop the out/ folder, auto-HTTPS, global CDN" />
                <AltHost name="Vercel" url="https://vercel.com" desc="Import GitHub repo, auto-detects static export" />
                <AltHost name="Cloudflare Pages" url="https://pages.cloudflare.com" desc="Connect GitHub, build command: npm run build, output: out" />
                <AltHost name="GitHub Gist" url="https://gist.github.com" desc="Host as a single-page HTML embed or share code" />
              </div>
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
              <FeatureRow icon={<Terminal />} label="100% free — no login, no server, no paywall" />
              <FeatureRow icon={<Globe />} label="External sources: Google Scholar, ResearchGate, etc." />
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

function CopyableCode({ id, copiedId, onCopy, code }: { id: string; copiedId: string | null; onCopy: (id: string, code: string) => void; code: string }) {
  const isCopied = copiedId === id;
  return (
    <div className="relative group rounded-lg bg-zinc-950 overflow-hidden">
      <button
        onClick={() => onCopy(id, code)}
        className="absolute right-2 top-2 flex items-center gap-1 rounded-md bg-zinc-800 px-2 py-1 text-[10px] font-mono text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200 transition-colors cursor-pointer opacity-70 group-hover:opacity-100"
      >
        {isCopied ? '✓ Copied!' : 'Copy'}
      </button>
      <pre className="overflow-x-auto p-4 text-[11px] font-mono text-zinc-300 leading-relaxed pr-20">
        {code}
      </pre>
    </div>
  );
}

function AltHost({ name, url, desc }: { name: string; url: string; desc: string }) {
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-border/40 bg-background/50 px-3 py-2.5 flex flex-col gap-1 hover:border-primary/40 transition-colors group">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-foreground group-hover:text-primary transition-colors">{name}</span>
        <ExternalLink className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
      <span className="text-[11px] text-muted-foreground">{desc}</span>
    </a>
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
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const [readingPaper, setReadingPaper] = useState<Paper | null>(null);
  const [chatPaper, setChatPaper] = useState<Paper | null>(null);
  const [summarizePaper, setSummarizePaper] = useState<Paper | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showGraph, setShowGraph] = useState(false);

  const buildSearchParams = useCallback((
    searchQuery: string, start: number, max: number, sort: string, catId?: string | null,
  ) => {
    const params: { query: string; start: number; max: number; sortBy: 'relevance' | 'newest' | 'citations'; category?: string } = {
      query: searchQuery, start, max, sortBy: sort as 'relevance' | 'newest' | 'citations',
    };
    if (catId) {
      const cat = getCategoryById(catId);
      if (cat) params.category = cat.arXivCategories[0];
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
      const data = await clientSearch(params);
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
      const data = await clientSearch(params);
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
      const data = await clientSearch(params);
      setPapers((prev) => {
        const ids = new Set(prev.map((p) => p.id));
        return [...prev, ...(data.papers || []).filter((p: Paper) => !ids.has(p.id))];
      });
      setTotalResults(data.totalResults || totalResults);
      setCurrentPage(nextPage);
    } catch { setError('Network error.'); } finally { setIsLoading(false); }
  }, [isLoading, currentPage, getEffectiveQuery, sortBy, categoryId, totalResults, buildSearchParams]);

  const handleSortChange = useCallback(async (newSort: 'relevance' | 'newest' | 'citations') => {
    setSortBy(newSort); if (!hasSearched) return;
    setIsLoading(true); setError(null); setCurrentPage(0);
    try {
      const params = buildSearchParams(getEffectiveQuery(), 0, 20, newSort, categoryId);
      const data = await clientSearch(params);
      setPapers(data.papers || []); setTotalResults(data.totalResults || 0);
    } catch {} finally { setIsLoading(false); }
  }, [hasSearched, getEffectiveQuery, categoryId, buildSearchParams]);

  const handleSync = useCallback(async () => {
    setIsSyncing(true); setError(null);
    try {
      const catArxiv = categoryId ? getCategoryById(categoryId)?.arXivCategories[0] : undefined;
      const data = await clientLatest({ max: 20, category: catArxiv });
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
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenCollections={() => setCollectionsOpen(true)}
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

              {/* Weekly Digest & Trending */}
              <div className="mb-8">
                <WeeklyDigest onCategorySelect={handleCategorySelect} />
              </div>

              {/* External Sources */}
              <div className="mb-8">
                <ExternalSources />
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
              <div className="mb-4">
                <SearchBar onSearch={handleSearch} initialQuery={query === 'Latest Submissions' ? '' : query} isLoading={isLoading} />
              </div>

              {/* Toolbar: Filters + Export + Graph */}
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)} className="h-7 gap-1.5 text-xs cursor-pointer">
                  <Zap className="h-3 w-3" /> Filters {showFilters ? '▲' : '▼'}
                </Button>
                <BibTeXExport papers={papers} />
                {papers.length > 0 && (
                  <Button variant="outline" size="sm" onClick={() => setShowGraph(!showGraph)} className="h-7 gap-1.5 text-xs cursor-pointer">
                    <Network className="h-3 w-3" /> Graph {showGraph ? '▲' : '▼'}
                  </Button>
                )}
                {readingPaper && (
                  <Button variant="outline" size="sm" onClick={() => setReadingPaper(null)} className="h-7 gap-1.5 text-xs cursor-pointer">
                    <FileText className="h-3 w-3" /> Close Reader
                  </Button>
                )}
              </div>

              {showFilters && (
                <div className="mb-4">
                  <AdvancedFilters
                    filters={{ dateFrom: '', dateTo: '', sources: [], minCitations: null, hasPdf: false, categories: [] }}
                    onFiltersChange={() => {}}
                    onApply={() => setShowFilters(false)}
                  />
                </div>
              )}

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

              {/* Citation Graph */}
              {showGraph && papers.length > 0 && (
                <div className="mt-6">
                  <CitationGraph papers={papers.slice(0, 20)} onPaperClick={(p) => setReadingPaper(p)} />
                </div>
              )}

              {/* AI Recommendations */}
              {hasSearched && query && (
                <div className="mt-6">
                  <AIRecommendations query={query} papers={papers} onSelectQuery={handleSearch} />
                </div>
              )}

              {/* Trend Analysis */}
              {hasSearched && query && (
                <div className="mt-4">
                  <TrendAnalysis query={query} category={categoryId ? getCategoryById(categoryId)?.name : undefined} />
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer />
      <WatchlistDrawer open={watchlistOpen} onOpenChange={setWatchlistOpen} />
      <SettingsDrawer open={settingsOpen} onOpenChange={setSettingsOpen} />
      <CollectionsDrawer open={collectionsOpen} onOpenChange={setCollectionsOpen} />

      {/* Overlays */}
      {readingPaper && <ReadingMode paper={readingPaper} onClose={() => setReadingPaper(null)} />}
      {chatPaper && <AIChat paper={chatPaper} onClose={() => setChatPaper(null)} isOpen={!!chatPaper} />}
      {summarizePaper && <AISummarizer paper={summarizePaper} onClose={() => setSummarizePaper(null)} onOpenChat={() => { setSummarizePaper(null); setChatPaper(summarizePaper); }} />}
    </div>
  );
}

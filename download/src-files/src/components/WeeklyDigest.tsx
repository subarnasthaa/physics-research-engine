'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Rss, TrendingUp, Newspaper, ArrowRight } from 'lucide-react';

interface DigestCategory {
  icon: string;
  name: string;
  topPaper: string;
  trend: string;
  trendUp: boolean;
  categoryId: string;
}

const DIGEST_CATEGORIES: DigestCategory[] = [
  {
    icon: '⚛️',
    name: 'Quantum Field Theory',
    topPaper: 'New dualities in N=4 supersymmetric Yang-Mills theory at strong coupling',
    trend: '12%',
    trendUp: true,
    categoryId: 'quantum-field-theory',
  },
  {
    icon: '🌌',
    name: 'Astrophysics & Cosmology',
    topPaper: 'Constraints on primordial gravitational waves from BICEP/Keck observations',
    trend: '8%',
    trendUp: true,
    categoryId: 'astrophysics-cosmology',
  },
  {
    icon: '🔬',
    name: 'Condensed Matter',
    topPaper: 'Observation of room-temperature superconductivity in modified hydride compounds',
    trend: '23%',
    trendUp: true,
    categoryId: 'condensed-matter',
  },
  {
    icon: '💥',
    name: 'Particle Physics',
    topPaper: 'Search for leptoquarks in pp collisions at √s = 13.6 TeV with the ATLAS detector',
    trend: '5%',
    trendUp: true,
    categoryId: 'particle-physics',
  },
  {
    icon: '🕳️',
    name: 'General Relativity',
    topPaper: 'Numerical simulations of binary black hole mergers with eccentric orbits',
    trend: '3%',
    trendUp: false,
    categoryId: 'general-relativity',
  },
];

interface RSSFeed {
  name: string;
  url: string;
  description: string;
}

const RSS_FEEDS: RSSFeed[] = [
  {
    name: 'arXiv Physics',
    url: 'https://export.arxiv.org/rss/physics',
    description: 'All physics preprints',
  },
  {
    name: 'INSPIRE-HEP',
    url: 'https://inspirehep.net/rss/',
    description: 'High energy physics literature',
  },
];

interface WeeklyDigestProps {
  onCategoryClick?: (categoryId: string) => void;
}

export function WeeklyDigest({ onCategoryClick }: WeeklyDigestProps) {
  return (
    <section className="space-y-6">
      {/* Main Header */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Newspaper className="h-5 w-5" />
            This Week in Physics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Trending categories and top papers from the past 7 days across arXiv, INSPIRE-HEP, and CORE.
          </p>
        </CardContent>
      </Card>

      {/* Category Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {DIGEST_CATEGORIES.map((cat) => (
          <Card
            key={cat.categoryId}
            className="group cursor-pointer hover:shadow-md transition-shadow"
            onClick={() => onCategoryClick?.(cat.categoryId)}
          >
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl" role="img" aria-hidden="true">
                    {cat.icon}
                  </span>
                  <h3 className="text-sm font-semibold leading-tight">{cat.name}</h3>
                </div>
                <div
                  className={`flex items-center gap-0.5 text-xs font-medium shrink-0 ${
                    cat.trendUp ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  <TrendingUp className={`h-3.5 w-3.5 ${!cat.trendUp ? 'rotate-180' : ''}`} />
                  {cat.trend}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[10px] uppercase tracking-wider font-medium text-muted-foreground">
                  Top Paper
                </div>
                <p className="text-xs leading-relaxed text-foreground/80 line-clamp-2">
                  {cat.topPaper}
                </p>
              </div>

              <div className="mt-3 flex items-center gap-1 text-xs text-muted-foreground group-hover:text-foreground transition-colors">
                <span>Browse category</span>
                <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* RSS Feeds Section */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Rss className="h-5 w-5" />
            Subscribe via RSS
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            Stay updated with RSS feeds from major physics repositories.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {RSS_FEEDS.map((feed) => (
              <a
                key={feed.url}
                href={feed.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-lg border p-3 hover:bg-muted/50 transition-colors group"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orange-500/10">
                  <Rss className="h-5 w-5 text-orange-500" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{feed.name}</span>
                    <Badge variant="secondary" className="text-[10px] px-1.5">
                      RSS
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground truncate">
                    {feed.description}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0 group-hover:translate-x-0.5 transition-transform" />
              </a>
            ))}
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
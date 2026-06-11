'use client';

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
        {/* Branding */}
        <div className="mb-4 text-center">
          <h3 className="text-sm font-semibold text-foreground">
            Free Physics Research Engine
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Open Access &bull; No Paywall &bull; No Login
          </p>
        </div>

        <Separator className="mx-auto mb-4 max-w-xs" />

        {/* Links — 4 columns on desktop, 2 on mobile */}
        <nav
          aria-label="External resources"
          className="mb-4 grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-3 lg:grid-cols-4"
        >
          {FOOTER_SOURCES.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline text-center"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <p className="text-center text-[11px] text-muted-foreground/70">
          Powered by free public APIs
        </p>
      </div>
    </footer>
  );
}
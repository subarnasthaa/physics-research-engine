'use client';

import { Separator } from '@/components/ui/separator';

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
            Open Access • No Paywall • No Login
          </p>
        </div>

        <Separator className="mx-auto mb-4 max-w-xs" />

        {/* Links */}
        <nav
          aria-label="External resources"
          className="mb-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2"
        >
          {[
            { label: 'arXiv', href: 'https://arxiv.org' },
            { label: 'INSPIRE-HEP', href: 'https://inspirehep.net' },
            { label: 'NASA ADS', href: 'https://ui.adsabs.harvard.edu' },
            { label: 'CERN Document Server', href: 'https://cds.cern.ch' },
          ].map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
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
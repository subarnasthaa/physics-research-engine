'use client';

import { motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Globe, GraduationCap, Brain, HeartPulse, Cpu, Monitor, BookOpen, Database, FileSearch, FilePlus, Atom, Telescope } from 'lucide-react';

const EXTERNAL_SOURCES = [
  {
    name: 'Google Scholar',
    url: 'https://scholar.google.com',
    description: 'Broadest academic search engine',
    icon: GraduationCap,
    color: 'text-blue-500',
  },
  {
    name: 'ResearchGate',
    url: 'https://www.researchgate.net',
    description: 'Network for researchers, share papers',
    icon: Globe,
    color: 'text-emerald-500',
  },
  {
    name: 'Semantic Scholar',
    url: 'https://www.semanticscholar.org',
    description: 'AI-powered paper search by Allen AI',
    icon: Brain,
    color: 'text-violet-500',
  },
  {
    name: 'PubMed',
    url: 'https://pubmed.ncbi.nlm.nih.gov',
    description: 'Biomedical / life sciences papers (NIH)',
    icon: HeartPulse,
    color: 'text-rose-500',
  },
  {
    name: 'IEEE Xplore',
    url: 'https://ieeexplore.ieee.org',
    description: 'Engineering & technology papers',
    icon: Cpu,
    color: 'text-sky-600',
  },
  {
    name: 'ACM Digital Library',
    url: 'https://dl.acm.org',
    description: 'Computer science papers',
    icon: Monitor,
    color: 'text-orange-500',
  },
  {
    name: 'SpringerLink',
    url: 'https://link.springer.com',
    description: 'Science / medicine / engineering journals',
    icon: BookOpen,
    color: 'text-cyan-600',
  },
  {
    name: 'Scopus',
    url: 'https://www.scopus.com',
    description: 'Largest abstract citation database',
    icon: Database,
    color: 'text-amber-600',
  },
  {
    name: 'DOAJ',
    url: 'https://doaj.org',
    description: 'Directory of Open Access Journals',
    icon: FileSearch,
    color: 'text-lime-600',
  },
  {
    name: 'Preprints.org',
    url: 'https://www.preprints.org',
    description: 'Multidisciplinary preprint server',
    icon: FilePlus,
    color: 'text-teal-500',
  },
  {
    name: 'arXiv (direct)',
    url: 'https://arxiv.org',
    description: 'Physics / math / CS preprint server',
    icon: Atom,
    color: 'text-red-500',
  },
  {
    name: 'NASA ADS',
    url: 'https://ui.adsabs.harvard.edu',
    description: 'Astrophysics Data System',
    icon: Telescope,
    color: 'text-indigo-400',
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.04 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

export function ExternalSources() {
  return (
    <section>
      <div className="mb-4 flex items-center gap-2">
        <Globe className="h-4.5 w-4.5 text-muted-foreground" />
        <h3 className="text-base font-semibold sm:text-lg">External Paper Sources</h3>
      </div>
      <p className="mb-4 text-xs text-muted-foreground sm:text-sm">
        Explore papers across the world&apos;s top academic databases and search engines.
      </p>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-40px' }}
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
      >
        {EXTERNAL_SOURCES.map((source) => (
          <motion.div key={source.name} variants={cardVariants}>
            <motion.div
              whileHover={{ y: -3, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            >
              <Card className="h-full border-border/60 transition-shadow hover:shadow-md">
                <CardContent className="flex flex-col gap-2.5 p-4">
                  <div className="flex items-center gap-2.5">
                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted/60 ${source.color}`}>
                      <source.icon className="h-4.5 w-4.5" />
                    </div>
                    <h4 className="text-sm font-semibold leading-tight">{source.name}</h4>
                  </div>
                  <p className="text-[11px] leading-relaxed text-muted-foreground sm:text-xs">
                    {source.description}
                  </p>
                  <Button
                    asChild
                    variant="ghost"
                    size="sm"
                    className="mt-auto h-7 w-full justify-start gap-1.5 text-xs text-muted-foreground hover:text-foreground px-2 cursor-pointer"
                  >
                    <a href={source.url} target="_blank" rel="noopener noreferrer">
                      Visit <ExternalLink className="h-3 w-3" />
                    </a>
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
'use client';

import { motion } from 'framer-motion';
import { ThemeToggle } from '@/components/ThemeToggle';

interface HeaderProps {
  onReset: () => void;
}

export function Header({ onReset }: HeaderProps) {
  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md"
    >
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
        <button
          onClick={onReset}
          className="group flex items-center gap-2.5 cursor-pointer"
          aria-label="Return to home"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-lg">
            ⚛️
          </span>
          <div className="flex flex-col">
            <h1 className="text-sm font-semibold tracking-tight text-foreground sm:text-base leading-tight">
              Free Physics Research Engine
            </h1>
            <span className="hidden text-[11px] text-muted-foreground sm:block">
              Search across arXiv, INSPIRE-HEP &amp; more
            </span>
          </div>
        </button>

        <ThemeToggle />
      </div>
    </motion.header>
  );
}
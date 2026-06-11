'use client';

import { RefreshCw, BookmarkCheck, Settings, FolderOpen } from 'lucide-react';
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
  onOpenSettings: () => void;
  onOpenCollections: () => void;
}

export function Header({ onReset, onSync, isSyncing = false, onOpenWatchlist, onOpenSettings, onOpenCollections }: HeaderProps) {
  const paperCount = useWatchlistStore((s) => s.papers.length);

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

        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Settings Button */}
          <Button variant="ghost" size="sm" onClick={onOpenSettings} className="h-8 gap-1.5 text-xs cursor-pointer" aria-label="Settings">
            <Settings className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Settings</span>
          </Button>

          {/* Collections Button */}
          <Button variant="ghost" size="sm" onClick={onOpenCollections} className="h-8 gap-1.5 text-xs cursor-pointer" aria-label="Collections">
            <FolderOpen className="h-3.5 w-3.5 text-violet-500" />
            <span className="hidden md:inline">Collections</span>
          </Button>

          {/* Sync Button */}
          <Button variant="outline" size="sm" onClick={onSync} disabled={isSyncing} className="h-8 gap-1.5 text-xs cursor-pointer" aria-label="Sync latest papers">
            <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Sync</span>
          </Button>

          {/* Watchlist Button */}
          <Button variant="outline" size="sm" onClick={onOpenWatchlist} className="relative h-8 gap-1.5 text-xs cursor-pointer" aria-label="Open watchlist">
            <BookmarkCheck className="h-3.5 w-3.5 text-amber-500" />
            <span className="hidden sm:inline">Watchlist</span>
            {paperCount > 0 && (
              <Badge className="absolute -top-1.5 -right-1.5 h-4 min-w-4 px-1 text-[10px] flex items-center justify-center bg-amber-500 text-white border-0">
                {paperCount > 9 ? '9+' : paperCount}
              </Badge>
            )}
          </Button>

          <ThemeToggle />
        </div>
      </div>
    </motion.header>
  );
}

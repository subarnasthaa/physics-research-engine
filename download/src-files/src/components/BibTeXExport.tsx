'use client';

import { useState } from 'react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileDown, Copy, Check, BookOpen } from 'lucide-react';
import { papersToBibtex, downloadBibtex } from '@/lib/bibtex';
import type { Paper } from '@/types/paper';

interface BibTeXExportProps {
  papers: Paper[];
  allPapers?: Paper[];
}

export function BibTeXExport({ papers, allPapers }: BibTeXExportProps) {
  const [copied, setCopied] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const selectedCount = papers.length;
  const allCount = allPapers?.length ?? 0;

  const hasPapers = selectedCount > 0;
  const hasAllPapers = allCount > 0 && allCount !== selectedCount;

  async function handleCopy() {
    const bibtex = papersToBibtex(papers);
    try {
      await navigator.clipboard.writeText(bibtex);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = bibtex;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  function handleDownload(exportPapers: Paper[]) {
    downloadBibtex(exportPapers);
    setIsOpen(false);
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          disabled={!hasPapers}
          className="gap-2"
        >
          <BookOpen className="h-4 w-4" />
          BibTeX
          {selectedCount > 0 && (
            <Badge variant="secondary" className="ml-1 h-5 min-w-5 justify-center rounded-full px-1.5 text-xs">
              {selectedCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64 p-3">
        <div className="space-y-3">
          <div className="text-sm font-medium">Export BibTeX</div>
          <div className="text-xs text-muted-foreground">
            {selectedCount} paper{selectedCount !== 1 ? 's' : ''} selected
          </div>

          <div className="space-y-2">
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-start gap-2"
              onClick={() => handleDownload(papers)}
            >
              <FileDown className="h-4 w-4" />
              Export Selected ({selectedCount})
            </Button>

            {hasAllPapers && (
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start gap-2"
                onClick={() => handleDownload(allPapers!)}
              >
                <FileDown className="h-4 w-4" />
                Export All ({allCount})
              </Button>
            )}

            <Button
              variant="outline"
              size="sm"
              className="w-full justify-start gap-2"
              onClick={handleCopy}
            >
              {copied ? (
                <Check className="h-4 w-4 text-emerald-500" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              {copied ? 'Copied!' : 'Copy BibTeX'}
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
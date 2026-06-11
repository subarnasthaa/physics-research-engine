'use client';

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { ExternalLink, Search, Copy, Check, User } from 'lucide-react';
import { useState, useCallback } from 'react';

interface AuthorProfileProps {
  authorName: string;
  children: React.ReactNode;
}

function encodeAuthorQuery(name: string): string {
  return encodeURIComponent(`author:"${name}"`);
}

export function AuthorProfile({ authorName, children }: AuthorProfileProps) {
  const [copied, setCopied] = useState(false);

  const scholarUrl = `https://scholar.google.com/scholar?q=${encodeAuthorQuery(authorName)}`;
  const inspireUrl = `https://inspirehep.net/literature?q=${encodeAuthorQuery(authorName)}`;
  const semanticUrl = `https://www.semanticscholar.org/search?q=${encodeURIComponent(authorName)}&sort=relevance`;

  const handleCopyName = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(authorName);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = authorName;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [authorName]);

  // Format name for "Last, First" display if it isn't already
  const displayName = authorName.includes(',')
    ? authorName
    : authorName;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          className="inline-flex items-center gap-1 hover:underline text-foreground/80 hover:text-foreground transition-colors cursor-pointer"
          onClick={(e) => e.stopPropagation()}
        >
          {children || (
            <>
              <User className="h-3 w-3" />
              <span>{authorName}</span>
            </>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-72 p-4" align="start">
        <div className="space-y-4">
          {/* Author Name */}
          <div>
            <h3 className="font-semibold text-sm leading-tight">{displayName}</h3>
          </div>

          {/* Search for papers */}
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-start gap-2"
            onClick={() => {
              // Dispatch a custom event that the parent can listen to
              window.dispatchEvent(
                new CustomEvent('author-search', { detail: authorName })
              );
            }}
          >
            <Search className="h-4 w-4" />
            Search papers by this author
          </Button>

          {/* Quick Links */}
          <div className="space-y-2">
            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Quick Links
            </div>
            <a
              href={scholarUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm hover:underline py-0.5"
            >
              <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
              Google Scholar
            </a>
            <a
              href={inspireUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm hover:underline py-0.5"
            >
              <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
              INSPIRE-HEP
            </a>
            <a
              href={semanticUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-sm hover:underline py-0.5"
            >
              <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
              Semantic Scholar
            </a>
          </div>

          {/* Copy name */}
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2"
            onClick={handleCopyName}
          >
            {copied ? (
              <Check className="h-4 w-4 text-emerald-500" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            {copied ? 'Copied!' : 'Copy author name'}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
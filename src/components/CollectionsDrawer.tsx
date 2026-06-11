'use client';

import { useState } from 'react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import {
  Plus,
  Trash2,
  ChevronDown,
  FolderOpen,
  X,
} from 'lucide-react';
import { useCollectionsStore } from '@/store/collections';
import type { Paper } from '@/types/paper';

const COLOR_OPTIONS = [
  { value: 'amber', class: 'bg-amber-500' },
  { value: 'emerald', class: 'bg-emerald-500' },
  { value: 'rose', class: 'bg-rose-500' },
  { value: 'violet', class: 'bg-violet-500' },
  { value: 'teal', class: 'bg-teal-500' },
  { value: 'orange', class: 'bg-orange-500' },
  { value: 'cyan', class: 'bg-cyan-500' },
  { value: 'pink', class: 'bg-pink-500' },
];

function getColorClass(color: string): string {
  const found = COLOR_OPTIONS.find((c) => c.value === color);
  return found ? found.class : 'bg-gray-500';
}

interface CollectionsDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPaperClick?: (paper: Paper) => void;
}

export function CollectionsDrawer({
  open,
  onOpenChange,
  onPaperClick,
}: CollectionsDrawerProps) {
  const {
    collections,
    createCollection,
    deleteCollection,
    removePaperFromCollection,
  } = useCollectionsStore();

  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState('teal');
  const [expandedCollections, setExpandedCollections] = useState<Set<string>>(new Set());
  const [showNewForm, setShowNewForm] = useState(false);

  function toggleExpand(id: string) {
    setExpandedCollections((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function handleCreate() {
    if (!newName.trim()) return;
    createCollection(newName.trim(), newColor);
    setNewName('');
    setNewColor('teal');
    setShowNewForm(false);
  }

  function handleDeleteCollection(id: string) {
    deleteCollection(id);
    setExpandedCollections((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-md p-0 flex flex-col">
        <SheetHeader className="p-4 pb-3 border-b">
          <SheetTitle className="flex items-center gap-2">
            <FolderOpen className="h-5 w-5" />
            Collections
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-hidden flex flex-col">
          <ScrollArea className="flex-1">
            <div className="p-4 space-y-3">
              {/* New Collection Form */}
              {showNewForm && (
                <div className="rounded-lg border bg-card p-3 space-y-3">
                  <Input
                    placeholder="Collection name..."
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
                    className="h-9"
                    autoFocus
                  />
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs text-muted-foreground">Color:</span>
                    {COLOR_OPTIONS.map((c) => (
                      <button
                        key={c.value}
                        className={`w-5 h-5 rounded-full ${c.class} transition-transform ${
                          newColor === c.value ? 'ring-2 ring-offset-2 ring-foreground scale-110' : 'hover:scale-110'
                        }`}
                        onClick={() => setNewColor(c.value)}
                        aria-label={`Select ${c.value} color`}
                      />
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={handleCreate} className="flex-1">
                      Create
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setShowNewForm(false);
                        setNewName('');
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}

              {/* Collections List */}
              {collections.length === 0 && !showNewForm && (
                <div className="text-center py-8 text-muted-foreground text-sm">
                  No collections yet. Create one to organize your papers.
                </div>
              )}

              {collections.map((collection) => {
                const isExpanded = expandedCollections.has(collection.id);
                const colorClass = getColorClass(collection.color);

                return (
                  <Collapsible
                    key={collection.id}
                    open={isExpanded}
                    onOpenChange={() => toggleExpand(collection.id)}
                  >
                    <div className="rounded-lg border bg-card">
                      <div className="flex items-center gap-2 p-3">
                        <div
                          className={`w-3 h-3 rounded-full shrink-0 ${colorClass}`}
                        />
                        <CollapsibleTrigger asChild>
                          <button className="flex-1 text-left text-sm font-medium truncate hover:underline">
                            {collection.name}
                          </button>
                        </CollapsibleTrigger>
                        <Badge variant="secondary" className="text-xs shrink-0">
                          {collection.papers.length}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 shrink-0 text-muted-foreground hover:text-rose-500"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteCollection(collection.id);
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                        />
                      </div>

                      <CollapsibleContent>
                        <div className="border-t max-h-64 overflow-y-auto">
                          {collection.papers.length === 0 ? (
                            <div className="p-3 text-xs text-muted-foreground text-center">
                              No papers in this collection
                            </div>
                          ) : (
                            <div className="divide-y">
                              {collection.papers.map((paper) => (
                                <div
                                  key={paper.id}
                                  className="flex items-start gap-2 p-2.5 hover:bg-muted/50 transition-colors group"
                                >
                                  <div className="flex-1 min-w-0">
                                    <p
                                      className="text-xs leading-relaxed line-clamp-2 cursor-pointer hover:underline"
                                      onClick={() => onPaperClick?.(paper)}
                                    >
                                      {paper.title}
                                    </p>
                                    <p className="text-[10px] text-muted-foreground mt-0.5 truncate">
                                      {paper.authors.slice(0, 2).join(', ')}
                                      {paper.authors.length > 2 && ' et al.'}
                                    </p>
                                  </div>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-rose-500"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      removePaperFromCollection(collection.id, paper.id);
                                    }}
                                  >
                                    <X className="h-3 w-3" />
                                  </Button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </CollapsibleContent>
                    </div>
                  </Collapsible>
                );
              })}
            </div>
          </ScrollArea>

          {/* New Collection Button */}
          {!showNewForm && (
            <div className="p-4 border-t">
              <Button
                variant="outline"
                className="w-full gap-2"
                onClick={() => setShowNewForm(true)}
              >
                <Plus className="h-4 w-4" />
                New Collection
              </Button>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
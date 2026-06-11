'use client';

import { useState } from 'react';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  SlidersHorizontal,
  ChevronDown,
  Calendar,
  Database,
  FileText,
  Hash,
  X,
} from 'lucide-react';

export interface FilterState {
  dateFrom: string;
  dateTo: string;
  sources: ('arXiv' | 'INSPIRE' | 'CORE')[];
  minCitations: number | null;
  hasPdf: boolean;
  categories: string[];
}

export const defaultFilterState: FilterState = {
  dateFrom: '',
  dateTo: '',
  sources: [],
  minCitations: null,
  hasPdf: false,
  categories: [],
};

const COMMON_CATEGORIES = [
  { id: 'hep-th', name: 'High Energy Physics - Theory' },
  { id: 'hep-ph', name: 'High Energy Physics - Phenomenology' },
  { id: 'hep-ex', name: 'High Energy Physics - Experiment' },
  { id: 'cond-mat', name: 'Condensed Matter' },
  { id: 'quant-ph', name: 'Quantum Physics' },
  { id: 'astro-ph', name: 'Astrophysics' },
  { id: 'gr-qc', name: 'General Relativity' },
  { id: 'nucl-th', name: 'Nuclear Theory' },
  { id: 'physics.plasm-ph', name: 'Plasma Physics' },
  { id: 'math-ph', name: 'Mathematical Physics' },
  { id: 'cond-mat.stat-mech', name: 'Statistical Mechanics' },
  { id: 'physics.comp-ph', name: 'Computational Physics' },
];

const SOURCE_OPTIONS: { value: 'arXiv' | 'INSPIRE' | 'CORE'; label: string }[] = [
  { value: 'arXiv', label: 'arXiv' },
  { value: 'INSPIRE', label: 'INSPIRE-HEP' },
  { value: 'CORE', label: 'CORE' },
];

interface AdvancedFiltersProps {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  onApply: () => void;
}

export function AdvancedFilters({
  filters,
  onFiltersChange,
  onApply,
}: AdvancedFiltersProps) {
  const [isOpen, setIsOpen] = useState(false);

  const hasActiveFilters =
    filters.dateFrom !== '' ||
    filters.dateTo !== '' ||
    filters.sources.length > 0 ||
    filters.minCitations !== null ||
    filters.hasPdf ||
    filters.categories.length > 0;

  function toggleSource(source: 'arXiv' | 'INSPIRE' | 'CORE') {
    const newSources = filters.sources.includes(source)
      ? filters.sources.filter((s) => s !== source)
      : [...filters.sources, source];
    onFiltersChange({ ...filters, sources: newSources });
  }

  function toggleCategory(category: string) {
    const newCategories = filters.categories.includes(category)
      ? filters.categories.filter((c) => c !== category)
      : [...filters.categories, category];
    onFiltersChange({ ...filters, categories: newCategories });
  }

  function handleMinCitationsChange(value: string) {
    const num = value.trim() === '' ? null : parseInt(value, 10);
    onFiltersChange({ ...filters, minCitations: isNaN(num) ? null : num });
  }

  function handleClearAll() {
    onFiltersChange(defaultFilterState);
    onApply();
  }

  const activeFilterCount = [
    filters.dateFrom !== '',
    filters.dateTo !== '',
    filters.sources.length > 0,
    filters.minCitations !== null,
    filters.hasPdf,
    filters.categories.length > 0,
  ].filter(Boolean).length;

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <div className="flex items-center gap-2">
        <CollapsibleTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Advanced Filters
            {activeFilterCount > 0 && (
              <Badge
                variant="secondary"
                className="ml-1 h-5 min-w-5 justify-center rounded-full px-1.5 text-xs"
              >
                {activeFilterCount}
              </Badge>
            )}
            <ChevronDown
              className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`}
            />
          </Button>
        </CollapsibleTrigger>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearAll}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="mr-1 h-3 w-3" />
            Clear
          </Button>
        )}
      </div>

      <CollapsibleContent className="mt-3">
        <div className="rounded-lg border bg-card p-4 space-y-5">
          {/* Date Range */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              Date Range
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 space-y-1">
                <Label htmlFor="date-from" className="text-xs text-muted-foreground">
                  From
                </Label>
                <Input
                  id="date-from"
                  type="date"
                  value={filters.dateFrom}
                  onChange={(e) =>
                    onFiltersChange({ ...filters, dateFrom: e.target.value })
                  }
                  className="h-9"
                />
              </div>
              <div className="flex-1 space-y-1">
                <Label htmlFor="date-to" className="text-xs text-muted-foreground">
                  To
                </Label>
                <Input
                  id="date-to"
                  type="date"
                  value={filters.dateTo}
                  onChange={(e) =>
                    onFiltersChange({ ...filters, dateTo: e.target.value })
                  }
                  className="h-9"
                />
              </div>
            </div>
          </div>

          {/* Sources */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Database className="h-4 w-4 text-muted-foreground" />
              Sources
            </div>
            <div className="flex flex-wrap gap-3">
              {SOURCE_OPTIONS.map((source) => (
                <div key={source.value} className="flex items-center gap-2">
                  <Checkbox
                    id={`source-${source.value}`}
                    checked={filters.sources.includes(source.value)}
                    onCheckedChange={() => toggleSource(source.value)}
                  />
                  <Label
                    htmlFor={`source-${source.value}`}
                    className="text-sm font-normal cursor-pointer"
                  >
                    {source.label}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Min Citations */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Hash className="h-4 w-4 text-muted-foreground" />
              Minimum Citations
            </div>
            <Input
              type="number"
              min={0}
              placeholder="e.g., 10"
              value={filters.minCitations ?? ''}
              onChange={(e) => handleMinCitationsChange(e.target.value)}
              className="h-9 max-w-40"
            />
          </div>

          {/* Has PDF Toggle */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-medium">
              <FileText className="h-4 w-4 text-muted-foreground" />
              Has PDF Available
            </div>
            <Switch
              checked={filters.hasPdf}
              onCheckedChange={(checked) =>
                onFiltersChange({ ...filters, hasPdf: checked })
              }
            />
          </div>

          {/* Categories */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Database className="h-4 w-4 text-muted-foreground" />
              arXiv Categories
              {filters.categories.length > 0 && (
                <Badge variant="secondary" className="text-xs">
                  {filters.categories.length} selected
                </Badge>
              )}
            </div>
            <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
              {COMMON_CATEGORIES.map((cat) => {
                const isSelected = filters.categories.includes(cat.id);
                return (
                  <Badge
                    key={cat.id}
                    variant={isSelected ? 'default' : 'outline'}
                    className="cursor-pointer select-none transition-colors"
                    onClick={() => toggleCategory(cat.id)}
                  >
                    {cat.name}
                    {isSelected && (
                      <X className="ml-1 h-3 w-3" />
                    )}
                  </Badge>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-2 border-t">
            <Button variant="outline" size="sm" onClick={handleClearAll}>
              Clear All
            </Button>
            <Button size="sm" onClick={onApply}>
              Apply Filters
            </Button>
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
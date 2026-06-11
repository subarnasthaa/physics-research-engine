export type PaperSource = 'arXiv' | 'INSPIRE' | 'CORE' | 'NASA ADS' | 'CERN' | 'DOAJ' | 'Unpaywall';

export interface Paper {
  id: string;
  title: string;
  authors: string[];
  year: number | null;
  abstract: string;
  pdfUrl: string | null;
  source: PaperSource;
  sourceUrl: string | null;
  doi: string | null;
  citations: number | null;
  categories: string[];
  publishedDate: string | null;
  updatedDate: string | null;
  journalRef: string | null;
}

export interface SearchParams {
  query: string;
  start?: number;
  maxResults?: number;
  sortBy?: 'relevance' | 'newest' | 'citations';
  category?: string;
  sources?: PaperSource[];
}

export interface SearchResult {
  papers: Paper[];
  totalResults: number;
  query: string;
  sources: PaperSource[];
  time: number;
}

export interface CategoryInfo {
  id: string;
  name: string;
  description: string;
  icon: string;
  arXivCategories: string[];
  inspireQuery: string;
  color: string;
}

export interface SearchSuggestion {
  query: string;
  type: 'expansion' | 'popular' | 'recent';
  count?: number;
}

export type ViewMode = 'home' | 'search' | 'category';

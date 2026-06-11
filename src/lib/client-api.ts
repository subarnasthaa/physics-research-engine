/**
 * Client-side API service for GitHub Pages deployment.
 * All API calls are made directly from the browser — no server routes needed.
 *
 * - arXiv: Uses CORS proxy (corsproxy.io) to fetch XML API, parsed with regex
 * - INSPIRE-HEP: Called directly (they support CORS)
 * - CORE: Called directly
 */

import type { Paper, PaperSource } from '@/types/paper';
import { deduplicatePapers, rankPapers, getTopicSuggestions } from '@/lib/search-utils';

// ═══════════════════════════════════════════════════════════════════════════
//  TYPES
// ═══════════════════════════════════════════════════════════════════════════

export interface ClientSearchParams {
  query: string;
  start?: number;
  max?: number;
  sortBy?: 'relevance' | 'newest' | 'citations';
  category?: string;
}

export interface ClientSearchResult {
  papers: Paper[];
  totalResults: number;
  sources: PaperSource[];
  time: number;
}

export interface ClientLatestParams {
  max?: number;
  category?: string;
}

// ═══════════════════════════════════════════════════════════════════════════
//  TIMEOUT UTILITY
// ═══════════════════════════════════════════════════════════════════════════

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Timeout')), ms);
    promise.then(
      (val) => { clearTimeout(timer); resolve(val); },
      (err) => { clearTimeout(timer); reject(err); },
    );
  });
}

// ═══════════════════════════════════════════════════════════════════════════
//  ARXIV (via CORS proxy)
// ═══════════════════════════════════════════════════════════════════════════

const ARXIV_API = 'https://export.arxiv.org/api/query';
const CORS_PROXY = 'https://corsproxy.io/?';

async function fetchArxivClient(params: {
  query: string;
  start: number;
  max: number;
  category?: string;
  sortBy?: string;
}): Promise<Paper[]> {
  const searchQuery = params.category
    ? `cat:${params.category}+AND+all:${encodeURIComponent(params.query)}`
    : `all:${encodeURIComponent(params.query)}`;

  const sortParam = params.sortBy === 'newest'
    ? 'sortBy=submittedDate&sortOrder=descending'
    : 'sortBy=relevance&sortOrder=descending';

  const arxivUrl = `${ARXIV_API}?search_query=${searchQuery}&start=${params.start}&max_results=${params.max}&${sortParam}`;
  const url = `${CORS_PROXY}${encodeURIComponent(arxivUrl)}`;

  const response = await withTimeout(fetch(url, {
    headers: { 'Accept': 'application/xml, text/xml', 'User-Agent': 'PhysicsResearchEngine/1.0' },
  }), 10000);

  if (!response.ok) throw new Error(`arXiv API returned ${response.status}`);
  const xmlText = await response.text();
  return parseArxivXML(xmlText);
}

async function fetchArxivLatest(params: { max: number; category?: string }): Promise<Paper[]> {
  const searchQuery = params.category
    ? `cat:${params.category}`
    : 'cat:physics*';

  const arxivUrl = `${ARXIV_API}?search_query=${searchQuery}&start=0&max_results=${params.max}&sortBy=submittedDate&sortOrder=descending`;
  const url = `${CORS_PROXY}${encodeURIComponent(arxivUrl)}`;

  const response = await withTimeout(fetch(url, {
    headers: { 'Accept': 'application/xml, text/xml', 'User-Agent': 'PhysicsResearchEngine/1.0' },
  }), 10000);

  if (!response.ok) throw new Error(`arXiv API returned ${response.status}`);
  const xmlText = await response.text();
  return parseArxivXML(xmlText);
}

// ═══════════════════════════════════════════════════════════════════════════
//  INSPIRE-HEP (direct — supports CORS)
// ═══════════════════════════════════════════════════════════════════════════

const INSPIRE_API = 'https://inspirehep.net/api/literature';

async function fetchInspireClient(params: {
  query: string;
  start: number;
  max: number;
  sortBy?: string;
}): Promise<Paper[]> {
  const sortValue = params.sortBy === 'newest' ? 'mostrecent' : 'mostcitations';
  const url = `${INSPIRE_API}?q=${encodeURIComponent(params.query)}&sort=${sortValue}&size=${params.max}&page=${Math.floor(params.start / params.max) + 1}`;

  const response = await withTimeout(fetch(url, {
    headers: { 'Accept': 'application/json', 'User-Agent': 'PhysicsResearchEngine/1.0' },
  }), 8000);

  if (response.status === 429) throw new Error('INSPIRE rate limited');
  if (!response.ok) throw new Error(`INSPIRE API returned ${response.status}`);

  const data = await response.json();
  return parseInspireResults(data);
}

async function fetchInspireLatest(params: { max: number; category?: string }): Promise<Paper[]> {
  const query = params.category
    ? `arXiv:${params.category}`
    : 'arXiv:physics';
  const url = `${INSPIRE_API}?q=${encodeURIComponent(query)}&sort=mostrecent&size=${params.max}`;

  const response = await withTimeout(fetch(url, {
    headers: { 'Accept': 'application/json', 'User-Agent': 'PhysicsResearchEngine/1.0' },
  }), 8000);

  if (response.status === 429) throw new Error('INSPIRE rate limited');
  if (!response.ok) throw new Error(`INSPIRE API returned ${response.status}`);

  const data = await response.json();
  return parseInspireResults(data);
}

// ═══════════════════════════════════════════════════════════════════════════
//  CORE (direct)
// ═══════════════════════════════════════════════════════════════════════════

const CORE_API = 'https://api.core.ac.uk/v3/search/works';

async function fetchCoreClient(params: {
  query: string;
  start: number;
  max: number;
}): Promise<Paper[]> {
  const url = `${CORE_API}?q=${encodeURIComponent(params.query)}&offset=${params.start}&limit=${params.max}`;

  const response = await withTimeout(fetch(url, {
    headers: { 'Accept': 'application/json', 'User-Agent': 'PhysicsResearchEngine/1.0' },
  }), 5000);

  if (response.status === 429) throw new Error('CORE rate limited');
  if (!response.ok) throw new Error(`CORE API returned ${response.status}`);

  const data = await response.json();
  return parseCoreResults(data.results || []);
}

async function fetchCoreLatest(params: { max: number; category?: string }): Promise<Paper[]> {
  const query = params.category || 'physics';
  const url = `${CORE_API}?q=${encodeURIComponent(query)}&offset=0&limit=${params.max}`;

  const response = await withTimeout(fetch(url, {
    headers: { 'Accept': 'application/json', 'User-Agent': 'PhysicsResearchEngine/1.0' },
  }), 5000);

  if (response.status === 429) throw new Error('CORE rate limited');
  if (!response.ok) throw new Error(`CORE API returned ${response.status}`);

  const data = await response.json();
  return parseCoreResults(data.results || []);
}

// ═══════════════════════════════════════════════════════════════════════════
//  PARSING FUNCTIONS (inlined from api-fetchers.ts)
// ═══════════════════════════════════════════════════════════════════════════

// ─── arXiv XML Parser ──────────────────────────────────────────────────────

function parseArxivXML(xml: string): Paper[] {
  const papers: Paper[] = [];
  const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
  let match: RegExpExecArray | null;

  while ((match = entryRegex.exec(xml)) !== null) {
    try {
      const p = parseArxivEntry(match[1]);
      if (p) papers.push(p);
    } catch { /* skip malformed */ }
  }
  return papers;
}

function parseArxivEntry(entry: string): Paper | null {
  const idMatch = entry.match(/<id>(.*?)<\/id>/);
  const arxivId = idMatch ? extractArxivId(idMatch[1]) : null;
  if (!arxivId) return null;

  const title = extractText(entry, '<title>', '</title>') || 'Untitled';
  const authors: string[] = [];
  const authorRegex = /<author>[\s\S]*?<name>(.*?)<\/name>[\s\S]*?<\/author>/g;
  let am: RegExpExecArray | null;
  while ((am = authorRegex.exec(entry)) !== null) {
    authors.push(cleanText(am[1]));
  }

  const abstract = extractText(entry, '<summary>', '</summary>') || '';
  const categories: string[] = [];
  const catRegex = /<category\s+term="([^"]+)"/g;
  let cm: RegExpExecArray | null;
  while ((cm = catRegex.exec(entry)) !== null) categories.push(cm[1]);

  const publishedDate = extractText(entry, '<published>', '</published>');
  const updatedDate = extractText(entry, '<updated>', '</updated>');
  const year = publishedDate ? parseInt(publishedDate.substring(0, 4), 10) || null : null;
  const doi = extractText(entry, '<doi>', '</doi>');
  const journalRef = extractText(entry, '<journal_ref>', '</journal_ref>');

  return {
    id: `arxiv-${arxivId}`,
    title: cleanText(title),
    authors,
    year,
    abstract: cleanText(abstract),
    pdfUrl: `https://arxiv.org/pdf/${arxivId}`,
    source: 'arXiv',
    sourceUrl: `https://arxiv.org/abs/${arxivId}`,
    doi,
    citations: null,
    categories,
    publishedDate,
    updatedDate,
    journalRef,
  };
}

function extractArxivId(url: string): string | null {
  const modern = url.match(/(\d{4}\.\d{4,5}(?:v\d+)?)/);
  if (modern) return modern[1];
  const legacy = url.match(/([a-z-]+\/[\d]+)/);
  return legacy ? legacy[1] : null;
}

// ─── INSPIRE JSON Parser ──────────────────────────────────────────────────

interface InspireHit {
  id: string;
  metadata: {
    titles?: Array<{ title: string }>;
    authors?: Array<{ full_name?: string; name?: string }>;
    abstracts?: Array<{ value: string; source?: string }>;
    citation_count?: number;
    arxiv_eprints?: Array<{ value: string; categories?: string[] }>;
    external_system_identifiers?: Array<{ schema?: string; value?: string }>;
    publication_info?: Array<{ journal_title?: string; journal_volume?: string; page_start?: string; artid?: string; year?: number }>;
    earliest_date?: string;
    latest_date?: string;
    keywords?: Array<{ value: string }>;
  };
}

function parseInspireResults(data: { hits?: { hits: InspireHit[] } }): Paper[] {
  const hits = data.hits?.hits || [];
  return hits.map(parseInspireHit).filter((p): p is Paper => p !== null);
}

function parseInspireHit(hit: InspireHit): Paper | null {
  const m = hit.metadata;
  const title = m.titles?.[0]?.title;
  if (!title) return null;

  const authors = (m.authors || []).map((a) => a.full_name || a.name || 'Unknown').filter(Boolean);
  const abstract = m.abstracts?.find((a) => a.source === 'arXiv')?.value || m.abstracts?.[0]?.value || '';
  const eprint = m.arxiv_eprints?.[0];
  const arxivId = eprint?.value || null;
  const doiObj = m.external_system_identifiers?.find((id) => id.schema === 'DOI');
  const pubInfo = m.publication_info?.[0];
  const journalRef = pubInfo ? [pubInfo.journal_title, pubInfo.journal_volume, pubInfo.page_start || pubInfo.artid].filter(Boolean).join(' ').trim() : null;

  return {
    id: `inspire-${hit.id}`,
    title,
    authors,
    year: pubInfo?.year || (m.earliest_date ? parseInt(m.earliest_date.substring(0, 4), 10) : null) || null,
    abstract,
    pdfUrl: arxivId ? `https://arxiv.org/pdf/${arxivId}` : null,
    source: 'INSPIRE',
    sourceUrl: `https://inspirehep.net/literature/${hit.id}`,
    doi: doiObj?.value || null,
    citations: m.citation_count ?? null,
    categories: [...(eprint?.categories || []), ...(m.keywords || []).map((k) => k.value).slice(0, 5)],
    publishedDate: m.earliest_date || null,
    updatedDate: m.latest_date || null,
    journalRef,
  };
}

// ─── CORE JSON Parser ─────────────────────────────────────────────────────

interface CoreResult {
  id?: string;
  title?: string;
  authors?: string[];
  abstract?: string | null;
  downloadUrl?: string | null;
  sourceFulltextUrls?: string[];
  publishedDate?: string | null;
  year?: number | null;
  doi?: string | null;
  citationCount?: number | null;
  topics?: string[];
  subjects?: string[];
  journals?: Array<{ title?: string; volume?: string; pages?: string }>;
}

function parseCoreResults(results: CoreResult[]): Paper[] {
  return results.map(parseCoreResult).filter((p): p is Paper => p !== null);
}

function parseCoreResult(r: CoreResult): Paper | null {
  if (!r.title) return null;

  const authors = Array.isArray(r.authors) ? r.authors.map((a) => (typeof a === 'string' ? a : String(a))) : [];
  const journal = r.journals?.[0];

  return {
    id: `core-${r.id || Math.random().toString(36).slice(2, 10)}`,
    title: cleanText(stripHtml(r.title)),
    authors: authors.map(cleanText),
    year: r.year || (r.publishedDate ? parseInt(r.publishedDate.substring(0, 4), 10) : null) || null,
    abstract: r.abstract ? cleanText(stripHtml(r.abstract)) : '',
    pdfUrl: r.downloadUrl || r.sourceFulltextUrls?.[0] || null,
    source: 'CORE',
    sourceUrl: r.doi ? `https://doi.org/${r.doi}` : r.downloadUrl || null,
    doi: r.doi || null,
    citations: r.citationCount ?? null,
    categories: [...(r.topics || []), ...(r.subjects || [])].slice(0, 10),
    publishedDate: r.publishedDate || null,
    updatedDate: null,
    journalRef: journal ? [journal.title, journal.volume, journal.pages].filter(Boolean).join(' ').trim() || null : null,
  };
}

// ─── Shared text utilities ────────────────────────────────────────────────

function extractText(str: string, open: string, close: string): string | null {
  const i = str.indexOf(open);
  if (i === -1) return null;
  const j = str.indexOf(close, i + open.length);
  return j === -1 ? null : str.slice(i + open.length, j);
}

function cleanText(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function stripHtml(text: string): string {
  return text.replace(/<[^>]*>/g, '');
}

// ═══════════════════════════════════════════════════════════════════════════
//  EXPORTED API FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Unified search across all three sources (arXiv, INSPIRE, CORE).
 * Uses Promise.allSettled for parallel fetching with graceful degradation.
 */
export async function clientSearch(params: ClientSearchParams): Promise<ClientSearchResult> {
  const start = params.start ?? 0;
  const max = params.max ?? 20;
  const sortBy = params.sortBy ?? 'relevance';
  const category = params.category;

  const startTime = performance.now();

  const [arxivResult, inspireResult, coreResult] = await Promise.allSettled([
    fetchArxivClient({ query: params.query, start, max, category, sortBy }),
    fetchInspireClient({ query: params.query, start, max, sortBy }),
    fetchCoreClient({ query: params.query, start, max }),
  ]);

  const allPapers: Paper[] = [];
  const sources: PaperSource[] = [];

  if (arxivResult.status === 'fulfilled') {
    allPapers.push(...arxivResult.value);
    if (arxivResult.value.length > 0) sources.push('arXiv');
  } else {
    console.warn('[clientSearch] arXiv failed:', arxivResult.reason);
  }

  if (inspireResult.status === 'fulfilled') {
    allPapers.push(...inspireResult.value);
    if (inspireResult.value.length > 0) sources.push('INSPIRE');
  } else {
    console.warn('[clientSearch] INSPIRE failed:', inspireResult.reason);
  }

  if (coreResult.status === 'fulfilled') {
    allPapers.push(...coreResult.value);
    if (coreResult.value.length > 0) sources.push('CORE');
  } else {
    console.warn('[clientSearch] CORE failed:', coreResult.reason);
  }

  // Deduplicate and rank
  const deduped = deduplicatePapers(allPapers);
  const ranked = rankPapers(deduped, sortBy);
  const elapsed = performance.now() - startTime;

  return {
    papers: ranked,
    totalResults: ranked.length,
    sources,
    time: Math.round(elapsed),
  };
}

/**
 * Fetch newest papers from all sources.
 */
export async function clientLatest(params: ClientLatestParams): Promise<ClientSearchResult> {
  const max = params.max ?? 20;
  const category = params.category;

  const startTime = performance.now();

  const [arxivResult, inspireResult, coreResult] = await Promise.allSettled([
    fetchArxivLatest({ max, category }),
    fetchInspireLatest({ max, category }),
    fetchCoreLatest({ max, category }),
  ]);

  const allPapers: Paper[] = [];
  const sources: PaperSource[] = [];

  if (arxivResult.status === 'fulfilled') {
    allPapers.push(...arxivResult.value);
    if (arxivResult.value.length > 0) sources.push('arXiv');
  }

  if (inspireResult.status === 'fulfilled') {
    allPapers.push(...inspireResult.value);
    if (inspireResult.value.length > 0) sources.push('INSPIRE');
  }

  if (coreResult.status === 'fulfilled') {
    allPapers.push(...coreResult.value);
    if (coreResult.value.length > 0) sources.push('CORE');
  }

  const deduped = deduplicatePapers(allPapers);
  const ranked = rankPapers(deduped, 'newest');
  const elapsed = performance.now() - startTime;

  return {
    papers: ranked,
    totalResults: ranked.length,
    sources,
    time: Math.round(elapsed),
  };
}

/**
 * Topic expansion suggestions (purely client-side, no API call needed).
 */
export async function clientSuggestions(query: string): Promise<{ suggestions: string[] }> {
  // Slight delay to feel natural (like a real API)
  await new Promise((r) => setTimeout(r, 50));
  return { suggestions: getTopicSuggestions(query) };
}
import { Paper } from '@/types/paper';

/**
 * Shared API fetcher functions for physics research sources.
 * These are used by both individual API routes and the unified search.
 */

// ─── arXiv ───────────────────────────────────────────────────────────────

const ARXIV_API = 'https://export.arxiv.org/api/query';

export interface FetchParams {
  query: string;
  start: number;
  max: number;
  category?: string;
}

export async function fetchArxiv(params: FetchParams): Promise<Paper[]> {
  const searchQuery = params.category
    ? `cat:${params.category}+AND+all:${encodeURIComponent(params.query)}`
    : `all:${encodeURIComponent(params.query)}`;

  const url = `${ARXIV_API}?search_query=${searchQuery}&start=${params.start}&max_results=${params.max}&sortBy=relevance&sortOrder=descending`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'PhysicsResearchEngine/1.0' },
    });
    clearTimeout(timeout);

    if (!response.ok) throw new Error(`arXiv API returned ${response.status}`);

    const xmlText = await response.text();
    return parseArxivXML(xmlText);
  } catch (err) {
    clearTimeout(timeout);
    console.warn('[arXiv] fetch failed:', err);
    throw err;
  }
}

// ─── INSPIRE-HEP ─────────────────────────────────────────────────────────

const INSPIRE_API = 'https://inspirehep.net/api/literature';
let lastInspireTime = 0;

export async function fetchInspire(params: FetchParams): Promise<Paper[]> {
  const url = `${INSPIRE_API}?q=${encodeURIComponent(params.query)}&sort=mostcitations&size=${params.max}&page=${Math.floor(params.start / params.max) + 1}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json', 'User-Agent': 'PhysicsResearchEngine/1.0' },
    });
    clearTimeout(timeout);

    if (response.status === 429) throw new Error('INSPIRE rate limited');
    if (!response.ok) throw new Error(`INSPIRE API returned ${response.status}`);

    const data = await response.json();
    return parseInspireResults(data);
  } catch (err) {
    clearTimeout(timeout);
    console.warn('[INSPIRE] fetch failed:', err);
    throw err;
  }
}

// ─── CORE ─────────────────────────────────────────────────────────────────

const CORE_API = 'https://api.core.ac.uk/v3/search/works';

export async function fetchCore(params: FetchParams): Promise<Paper[]> {
  const url = `${CORE_API}?q=${encodeURIComponent(params.query)}&offset=${params.start}&limit=${params.max}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json', 'User-Agent': 'PhysicsResearchEngine/1.0' },
    });
    clearTimeout(timeout);

    if (response.status === 429) throw new Error('CORE rate limited');
    if (!response.ok) throw new Error(`CORE API returned ${response.status}`);

    const data = await response.json();
    return parseCoreResults(data.results || []);
  } catch (err) {
    clearTimeout(timeout);
    console.warn('[CORE] fetch failed:', err);
    throw err;
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// PARSING FUNCTIONS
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
  // Modern format: 2301.00001 or 2301.00001v1
  const modern = url.match(/(\d{4}\.\d{4,5}(?:v\d+)?)/);
  if (modern) return modern[1];
  // Legacy format: hep-th/0601001 or math-ph/0405012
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

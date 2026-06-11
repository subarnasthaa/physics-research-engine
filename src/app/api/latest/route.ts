import { NextRequest, NextResponse } from 'next/server';
import { fetchArxiv, fetchInspire, FetchParams } from '@/lib/api-fetchers';
import { deduplicatePapers } from '@/lib/search-utils';

/**
 * Latest Papers API Route (Sync Button)
 *
 * Fetches the most recently submitted physics papers from arXiv and INSPIRE-HEP.
 * Used by the Sync button to pull the newest submissions.
 *
 * Query Parameters:
 * - category: optional arXiv category (e.g., "hep-th", "quant-ph")
 * - max: max results (default 20, max 50)
 */

const PHYSICS_QUERY = 'cat:physics*';

export async function GET(request: NextRequest) {
  const startTime = performance.now();

  try {
    const { searchParams } = request.nextUrl;
    const category = searchParams.get('category') || undefined;
    const max = Math.min(parseInt(searchParams.get('max') || '20', 10), 50);

    // Fetch newest from arXiv
    const arxivParams: FetchParams = {
      query: 'physics',
      start: 0,
      max,
      category,
    };

    // Fetch recent from INSPIRE (sorted by newest)
    const inspireParams: FetchParams = {
      query: category || 'physics',
      start: 0,
      max: Math.ceil(max / 2),
    };

    const [arxivResult, inspireResult] = await Promise.allSettled([
      fetchNewestArxiv(arxivParams),
      fetchInspire(inspireParams),
    ]);

    const allPapers: any[] = [];
    const sources: string[] = [];

    if (arxivResult.status === 'fulfilled') {
      allPapers.push(...arxivResult.value);
      sources.push('arXiv');
    } else {
      console.warn('[Latest] arXiv failed:', arxivResult.reason);
    }

    if (inspireResult.status === 'fulfilled') {
      allPapers.push(...inspireResult.value);
      sources.push('INSPIRE');
    } else {
      console.warn('[Latest] INSPIRE failed:', inspireResult.reason);
    }

    const deduplicated = deduplicatePapers(allPapers);
    // Sort by published date descending
    deduplicated.sort((a, b) => {
      const dateA = a.publishedDate || '';
      const dateB = b.publishedDate || '';
      return dateB.localeCompare(dateA);
    });
    const paginated = deduplicated.slice(0, max);

    const elapsed = performance.now() - startTime;

    return NextResponse.json({
      papers: paginated,
      totalResults: deduplicated.length,
      query: category ? `Latest: ${category}` : 'Latest submissions',
      sources,
      time: Math.round(elapsed),
    });
  } catch (error) {
    console.error('[Latest API Error]', error);
    return NextResponse.json(
      { error: 'Failed to fetch latest papers' },
      { status: 500 }
    );
  }
}

/**
 * Fetch newest arXiv papers sorted by submission date.
 */
async function fetchNewestArxiv(params: FetchParams) {
  const searchQuery = params.category
    ? `cat:${params.category}`
    : 'cat:physics*';

  const url = `https://export.arxiv.org/api/query?search_query=${encodeURIComponent(searchQuery)}&start=${params.start}&max_results=${params.max}&sortBy=submittedDate&sortOrder=descending`;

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
    return parseArxivXMLDirect(xmlText);
  } catch (err) {
    clearTimeout(timeout);
    console.warn('[Latest arXiv] fetch failed:', err);
    throw err;
  }
}

// Minimal inline parser to avoid circular imports
function parseArxivXMLDirect(xml: string) {
  const papers: any[] = [];
  const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
  let match: RegExpExecArray | null;

  while ((match = entryRegex.exec(xml)) !== null) {
    try {
      const entry = match[1];
      const idMatch = entry.match(/<id>(.*?)<\/id>/);
      const arxivId = idMatch ? extractArxivId(idMatch[1]) : null;
      if (!arxivId) continue;

      const title = extractText(entry, '<title>', '</title>') || 'Untitled';
      const authors: string[] = [];
      const authorRegex = /<author>[\s\S]*?<name>(.*?)<\/name>[\s\S]*?<\/author>/g;
      let am: RegExpExecArray | null;
      while ((am = authorRegex.exec(entry)) !== null) {
        authors.push(am[1].replace(/\s+/g, ' ').trim());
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

      papers.push({
        id: `arxiv-${arxivId}`,
        title: title.replace(/\s+/g, ' ').trim(),
        authors,
        year,
        abstract: abstract.replace(/\s+/g, ' ').trim(),
        pdfUrl: `https://arxiv.org/pdf/${arxivId}`,
        source: 'arXiv',
        sourceUrl: `https://arxiv.org/abs/${arxivId}`,
        doi,
        citations: null,
        categories,
        publishedDate,
        updatedDate,
        journalRef,
      });
    } catch { /* skip */ }
  }
  return papers;
}

function extractArxivId(url: string): string | null {
  const modern = url.match(/(\d{4}\.\d{4,5}(?:v\d+)?)/);
  if (modern) return modern[1];
  const legacy = url.match(/([a-z-]+\/[\d]+)/);
  return legacy ? legacy[1] : null;
}

function extractText(str: string, open: string, close: string): string | null {
  const i = str.indexOf(open);
  if (i === -1) return null;
  const j = str.indexOf(close, i + open.length);
  return j === -1 ? null : str.slice(i + open.length, j);
}

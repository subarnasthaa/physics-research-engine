import { NextRequest, NextResponse } from 'next/server';
import { fetchArxiv } from '@/lib/api-fetchers';

/**
 * arXiv API Proxy Route
 *
 * Proxies search requests to the arXiv API (https://export.arxiv.org/api/query),
 * parses the XML response into normalized Paper objects.
 *
 * Query Parameters:
 * - q: search query string
 * - start: offset for pagination (default 0)
 * - max: number of results to return (default 10, max 30)
 * - category: optional arXiv category string (e.g., "hep-th")
 */

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const query = searchParams.get('q');
    const start = parseInt(searchParams.get('start') || '0', 10);
    const max = Math.min(parseInt(searchParams.get('max') || '10', 10), 30);
    const category = searchParams.get('category');

    if (!query) {
      return NextResponse.json(
        { error: 'Missing required parameter: q' },
        { status: 400 }
      );
    }

    const papers = await fetchArxiv({ query, start, max, category: category || undefined });

    return NextResponse.json(
      { papers, totalResults: papers.length, source: 'arXiv' as const },
      {
        headers: {
          'Cache-Control': 's-maxage=300, stale-while-revalidate=600',
        },
      }
    );
  } catch (error: unknown) {
    if (error instanceof Error && error.name === 'AbortError') {
      return NextResponse.json(
        { error: 'arXiv API request timed out' },
        { status: 504 }
      );
    }
    console.error('[arXiv API Error]', error);
    return NextResponse.json(
      { error: 'Failed to fetch results from arXiv' },
      { status: 500 }
    );
  }
}

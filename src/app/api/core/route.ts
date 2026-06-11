import { NextRequest, NextResponse } from 'next/server';
import { fetchCore } from '@/lib/api-fetchers';

/**
 * CORE API Proxy Route
 *
 * Proxies search requests to the CORE API (https://api.core.ac.uk/v3/search/works).
 * CORE aggregates open access research papers from repositories worldwide.
 *
 * Query Parameters:
 * - q: search query string
 * - offset: offset for pagination (default 0)
 * - limit: number of results to return (default 10, max 20)
 */

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const query = searchParams.get('q');
    const offset = parseInt(searchParams.get('offset') || '0', 10);
    const limit = Math.min(parseInt(searchParams.get('limit') || '10', 10), 20);

    if (!query) {
      return NextResponse.json(
        { error: 'Missing required parameter: q' },
        { status: 400 }
      );
    }

    const papers = await fetchCore({ query, start: offset, max: limit });

    return NextResponse.json(
      {
        papers,
        totalResults: papers.length,
        source: 'CORE',
      },
      {
        headers: {
          'Cache-Control': 's-maxage=300, stale-while-revalidate=600',
        },
      }
    );
  } catch (error: unknown) {
    if (error instanceof Error && error.message.includes('rate limited')) {
      return NextResponse.json(
        { error: 'CORE rate limit exceeded. Please try again later.' },
        { status: 429 }
      );
    }
    if (error instanceof Error && error.name === 'AbortError') {
      return NextResponse.json(
        { error: 'CORE API request timed out' },
        { status: 504 }
      );
    }
    console.error('[CORE API Error]', error);
    return NextResponse.json(
      { error: 'Failed to fetch results from CORE' },
      { status: 500 }
    );
  }
}

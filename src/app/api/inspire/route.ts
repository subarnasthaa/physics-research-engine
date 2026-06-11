import { NextRequest, NextResponse } from 'next/server';
import { fetchInspire } from '@/lib/api-fetchers';

/**
 * INSPIRE-HEP API Proxy Route
 *
 * Proxies search requests to the INSPIRE-HEP literature API
 * (https://inspirehep.net/api/literature).
 *
 * Query Parameters:
 * - q: search query string
 * - start: offset for pagination (default 0)
 * - size: number of results to return (default 10, max 25)
 */

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const query = searchParams.get('q');
    const start = parseInt(searchParams.get('start') || '0', 10);
    const size = Math.min(parseInt(searchParams.get('size') || '10', 10), 25);

    if (!query) {
      return NextResponse.json(
        { error: 'Missing required parameter: q' },
        { status: 400 }
      );
    }

    const papers = await fetchInspire({ query, start, max: size });

    return NextResponse.json(
      {
        papers,
        totalResults: papers.length,
        source: 'INSPIRE',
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
        { error: 'INSPIRE-HEP rate limit exceeded. Please try again later.' },
        { status: 429 }
      );
    }
    if (error instanceof Error && error.name === 'AbortError') {
      return NextResponse.json(
        { error: 'INSPIRE API request timed out' },
        { status: 504 }
      );
    }
    console.error('[INSPIRE API Error]', error);
    return NextResponse.json(
      { error: 'Failed to fetch results from INSPIRE-HEP' },
      { status: 500 }
    );
  }
}

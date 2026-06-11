import { NextRequest, NextResponse } from 'next/server';
import { Paper, SearchResult, PaperSource } from '@/types/paper';
import { deduplicatePapers, rankPapers } from '@/lib/search-utils';
import { fetchArxiv, fetchInspire, fetchCore, FetchParams } from '@/lib/api-fetchers';

/**
 * Unified Search API Route (PRIMARY SEARCH ENDPOINT)
 *
 * Aggregates search results from arXiv, INSPIRE-HEP, and CORE simultaneously,
 * then deduplicates and ranks the combined results.
 *
 * Query Parameters:
 * - q: search query string (required)
 * - start: offset for pagination (default 0)
 * - max: maximum results to return (default 20)
 * - sort: sorting method - 'relevance' | 'newest' | 'citations' (default 'relevance')
 * - category: optional arXiv category filter (e.g., "hep-th")
 */

export async function GET(request: NextRequest) {
  const startTime = performance.now();

  try {
    const { searchParams } = request.nextUrl;
    const query = searchParams.get('q');
    const start = parseInt(searchParams.get('start') || '0', 10);
    const max = Math.min(parseInt(searchParams.get('max') || '20', 10), 50);
    const sort = (searchParams.get('sort') || 'relevance') as 'relevance' | 'newest' | 'citations';
    const category = searchParams.get('category') || undefined;

    if (!query) {
      return NextResponse.json(
        { error: 'Missing required parameter: q' },
        { status: 400 }
      );
    }

    // Divide results across sources
    const perSource = Math.ceil(max / 3);
    const baseParams: FetchParams = { query, start, max: perSource, category };

    // Fetch from all sources in parallel
    const [arxivResult, inspireResult, coreResult] = await Promise.allSettled([
      fetchArxiv(baseParams),
      fetchInspire(baseParams),
      fetchCore(baseParams),
    ]);

    // Collect successful results
    const allPapers: Paper[] = [];
    const successfulSources: PaperSource[] = [];

    if (arxivResult.status === 'fulfilled') {
      allPapers.push(...arxivResult.value);
      successfulSources.push('arXiv');
    } else {
      console.warn('[Search] arXiv source failed:', arxivResult.reason);
    }

    if (inspireResult.status === 'fulfilled') {
      allPapers.push(...inspireResult.value);
      successfulSources.push('INSPIRE');
    } else {
      console.warn('[Search] INSPIRE source failed:', inspireResult.reason);
    }

    if (coreResult.status === 'fulfilled') {
      allPapers.push(...coreResult.value);
      successfulSources.push('CORE');
    } else {
      console.warn('[Search] CORE source failed:', coreResult.reason);
    }

    // Deduplicate across sources
    const deduplicated = deduplicatePapers(allPapers);

    // Rank according to sort criteria
    const ranked = rankPapers(deduplicated, sort);

    // Apply pagination
    const paginated = ranked.slice(0, max);

    const elapsed = performance.now() - startTime;

    const result: SearchResult = {
      papers: paginated,
      totalResults: deduplicated.length,
      query,
      sources: successfulSources,
      time: Math.round(elapsed),
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error('[Search API Error]', error);
    return NextResponse.json(
      { error: 'Search failed unexpectedly' },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { getTopicSuggestions } from '@/lib/search-utils';

/**
 * Search Suggestions API Route
 *
 * Returns topic expansion suggestions for a given query.
 * Uses the getTopicSuggestions utility to map query terms to related
 * physics research topics, helping users discover relevant search terms.
 *
 * Query Parameters:
 * - q: search query string (required)
 */

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const query = searchParams.get('q');

    if (!query) {
      return NextResponse.json(
        { error: 'Missing required parameter: q' },
        { status: 400 }
      );
    }

    const suggestions = getTopicSuggestions(query);

    return NextResponse.json({ suggestions });
  } catch (error) {
    console.error('[Suggestions API Error]', error);
    return NextResponse.json(
      { error: 'Failed to generate suggestions' },
      { status: 500 }
    );
  }
}

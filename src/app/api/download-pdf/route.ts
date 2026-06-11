import { NextRequest, NextResponse } from 'next/server';
import { Paper, SearchResult } from '@/types/paper';
import { fetchArxiv } from '@/lib/api-fetchers';

/**
 * PDF Download Proxy API Route
 *
 * Proxies PDF downloads through our server to enable direct download
 * instead of opening in browser. Sets Content-Disposition header.
 */

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const url = searchParams.get('url');

  if (!url) {
    return NextResponse.json({ error: 'Missing url parameter' }, { status: 400 });
  }

  // Only allow known PDF sources
  const allowed = url.startsWith('https://arxiv.org/pdf/') ||
    url.startsWith('https://inspirehep.net/') ||
    url.endsWith('.pdf');

  if (!allowed) {
    return NextResponse.json({ error: 'URL not allowed' }, { status: 403 });
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);

    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'PhysicsResearchEngine/1.0',
      },
      redirect: 'follow',
    });
    clearTimeout(timeout);

    if (!response.ok) {
      return NextResponse.json(
        { error: `Failed to fetch PDF: ${response.status}` },
        { status: response.status }
      );
    }

    // Extract filename from URL
    const urlPath = url.split('?')[0];
    const filename = urlPath.split('/').pop() || 'paper.pdf';

    const contentType = response.headers.get('content-type') || 'application/pdf';
    const buffer = await response.arrayBuffer();

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': buffer.byteLength.toString(),
        'Cache-Control': 'public, max-age=86400',
      },
    });
  } catch (error) {
    console.error('[PDF Download Error]', error);
    return NextResponse.json(
      { error: 'Failed to download PDF' },
      { status: 500 }
    );
  }
}

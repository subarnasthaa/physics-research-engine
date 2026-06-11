import { NextRequest, NextResponse } from 'next/server';
import { ZAI } from 'z-ai-web-dev-sdk';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { papers, query } = body;

    if (!query || typeof query !== 'string') {
      return NextResponse.json(
        { error: 'Missing required field: query' },
        { status: 400 }
      );
    }

    const papersSummary = Array.isArray(papers) && papers.length > 0
      ? papers
          .slice(0, 10)
          .map(
            (p: { title?: string; authors?: string[]; abstract?: string }, i: number) =>
              `${i + 1}. "${p.title || 'Untitled'}" — ${(p.authors || []).slice(0, 2).join(', ')}${p.authors?.length > 2 ? ' et al.' : ''}`
          )
          .join('\n')
      : 'No current results.';

    const systemPrompt = `You are a physics research assistant specializing in literature discovery. Given a user's search query and their current search results, suggest alternative or related search queries they should try.

Your response must be valid JSON with exactly these fields:
- "recommendations": An array of 4-6 search query strings to try. Make them specific, varied, and useful for a physics researcher.
- "explanation": A 1-2 sentence explanation of why these queries might help.

Respond ONLY with the JSON object, no extra text.`;

    const userMessage = `User's query: "${query}"\n\nCurrent top results:\n${papersSummary}\n\nSuggest related search queries the researcher should explore.`;

    const zai = ZAI.create();
    const response = await zai.chat.completions.create({
      model: 'glm-4-flash',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      temperature: 0.6,
    });

    const content = response.choices?.[0]?.message?.content || '';
    const parsed = parseJSONResponse(content);

    return NextResponse.json({
      recommendations: Array.isArray(parsed.recommendations)
        ? parsed.recommendations.slice(0, 6)
        : [],
      explanation: typeof parsed.explanation === 'string'
        ? parsed.explanation
        : 'Try these related queries to broaden your research.',
    });
  } catch (error) {
    console.error('[AI Recommend Error]', error);
    return NextResponse.json(
      { error: 'Failed to generate recommendations. Please try again.' },
      { status: 500 }
    );
  }
}

function parseJSONResponse(text: string): Record<string, unknown> {
  try {
    return JSON.parse(text);
  } catch {
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[1].trim());
      } catch {
        // fall through
      }
    }
    const braceMatch = text.match(/\{[\s\S]*\}/);
    if (braceMatch) {
      try {
        return JSON.parse(braceMatch[0]);
      } catch {
        // fall through
      }
    }
  }
  return {};
}
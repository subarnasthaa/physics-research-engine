import { NextRequest, NextResponse } from 'next/server';
import { ZAI } from 'z-ai-web-dev-sdk';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { query, category } = body;

    if (!query || typeof query !== 'string') {
      return NextResponse.json(
        { error: 'Missing required field: query' },
        { status: 400 }
      );
    }

    const categoryHint = category
      ? `The user is specifically interested in the "${category}" subfield of physics.`
      : '';

    const systemPrompt = `You are a physics research trends analyst. Based on the user's query, provide a plausible analysis of current research trends in that area of physics.

Your response must be valid JSON with exactly these fields:
- "trends": An array of 4-6 trend objects, each with:
  - "topic": A specific research topic or direction (string)
  - "direction": One of "rising", "stable", or "declining" (string)
  - "description": A 1-2 sentence explanation of the trend (string)
- "summary": A 2-3 sentence overview of the overall trend landscape for this area.

Base your analysis on general knowledge of physics research up to early 2025. Be specific and informative.
Respond ONLY with the JSON object, no extra text.`;

    const userMessage = `Analyze research trends for: "${query}"${categoryHint ? '\n\n' + categoryHint : ''}`;

    const zai = ZAI.create();
    const response = await zai.chat.completions.create({
      model: 'glm-4-flash',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      temperature: 0.5,
    });

    const content = response.choices?.[0]?.message?.content || '';
    const parsed = parseJSONResponse(content);

    const validDirections = ['rising', 'stable', 'declining'];
    const trends = Array.isArray(parsed.trends)
      ? parsed.trends
          .filter(
            (t: Record<string, unknown>) =>
              typeof t.topic === 'string' &&
              validDirections.includes(t.direction) &&
              typeof t.description === 'string'
          )
          .map((t: Record<string, unknown>) => ({
            topic: t.topic as string,
            direction: t.direction as 'rising' | 'stable' | 'declining',
            description: t.description as string,
          }))
          .slice(0, 6)
      : [];

    return NextResponse.json({
      trends,
      summary: typeof parsed.summary === 'string'
        ? parsed.summary
        : 'Trend analysis is currently unavailable for this query.',
    });
  } catch (error) {
    console.error('[AI Trends Error]', error);
    return NextResponse.json(
      { error: 'Failed to analyze trends. Please try again.' },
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
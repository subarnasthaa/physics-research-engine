import { NextRequest, NextResponse } from 'next/server';
import { ZAI } from 'z-ai-web-dev-sdk';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { abstract, title, authors } = body;

    if (!abstract || !title) {
      return NextResponse.json(
        { error: 'Missing required fields: abstract, title' },
        { status: 400 }
      );
    }

    const authorStr = Array.isArray(authors) ? authors.join(', ') : String(authors || 'Unknown');

    const systemPrompt = `You are a physics research assistant. Summarize this paper in clear, accessible language. Your response must be valid JSON with exactly these fields:
- "summary": A 2-3 sentence plain-language summary of the paper.
- "keyFindings": An array of 3-5 key findings as concise strings.
- "difficulty": One of "beginner", "intermediate", or "advanced" based on the required physics background.
Respond ONLY with the JSON object, no extra text.`;

    const userMessage = `Title: ${title}\nAuthors: ${authorStr}\n\nAbstract:\n${abstract}`;

    const zai = ZAI.create();
    const response = await zai.chat.completions.create({
      model: 'glm-4-flash',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      temperature: 0.3,
    });

    const content = response.choices?.[0]?.message?.content || '';
    const parsed = parseJSONResponse(content);

    return NextResponse.json({
      summary: parsed.summary || '',
      keyFindings: Array.isArray(parsed.keyFindings) ? parsed.keyFindings : [],
      difficulty: ['beginner', 'intermediate', 'advanced'].includes(parsed.difficulty)
        ? parsed.difficulty
        : 'intermediate',
    });
  } catch (error) {
    console.error('[AI Summarize Error]', error);
    return NextResponse.json(
      { error: 'Failed to generate summary. Please try again.' },
      { status: 500 }
    );
  }
}

function parseJSONResponse(text: string): Record<string, unknown> {
  // Try direct parse first
  try {
    return JSON.parse(text);
  } catch {
    // Try extracting JSON from markdown code block
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[1].trim());
      } catch {
        // fall through
      }
    }
    // Try finding first { ... } block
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
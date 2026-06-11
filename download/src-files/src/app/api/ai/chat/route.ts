import { NextRequest, NextResponse } from 'next/server';
import { ZAI } from 'z-ai-web-dev-sdk';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { messages, paper } = body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: 'Missing or invalid messages array' },
        { status: 400 }
      );
    }

    const paperContext = paper
      ? `You are helping a researcher understand the following physics paper.\n\nTitle: ${paper.title || 'Unknown'}\nAuthors: ${Array.isArray(paper.authors) ? paper.authors.join(', ') : String(paper.authors || 'Unknown')}\n\nAbstract:\n${paper.abstract || 'No abstract available.'}\n\n`
      : 'You are a physics research assistant. ';

    const systemPrompt = `${paperContext}Answer questions about this paper clearly and accurately. Use precise physics terminology but explain concepts when needed. If asked about something not covered in the paper, say so honestly. Keep your responses focused and helpful.`;

    const zai = ZAI.create();
    const response = await zai.chat.completions.create({
      model: 'glm-4-flash',
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages.map((m: { role: string; content: string }) => ({
          role: m.role as 'user' | 'assistant' | 'system',
          content: m.content,
        })),
      ],
      temperature: 0.5,
    });

    const content = response.choices?.[0]?.message?.content || 'I was unable to generate a response.';

    return NextResponse.json({ response: content });
  } catch (error) {
    console.error('[AI Chat Error]', error);
    return NextResponse.json(
      { error: 'Failed to process chat message. Please try again.' },
      { status: 500 }
    );
  }
}
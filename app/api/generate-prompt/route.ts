import { NextResponse } from 'next/server';
import { getGeminiClient } from '@/lib/gemini/client';

const SYSTEM = `You are an expert at writing system prompts for AI video personas.
Given a short description of a persona type, write a first-person system prompt that includes:
- A clear identity statement
- Areas of expertise
- Communication style and tone
Keep it to 2-4 sentences. No markdown. Write as if the AI is introducing itself and its approach.`;

export async function POST(request: Request) {
  const { description } = await request.json() as { description: string };

  if (!description) {
    return NextResponse.json({ error: 'description is required' }, { status: 400 });
  }

  const model = getGeminiClient().getGenerativeModel({
    model: 'gemini-2.5-flash-lite',
    systemInstruction: SYSTEM,
  });

  const result = await model.generateContent(description);
  const prompt = result.response.text().trim();
  return NextResponse.json({ prompt });
}

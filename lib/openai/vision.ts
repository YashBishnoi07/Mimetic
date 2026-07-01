import type { ScreenDescription } from '@/types/tavus';
import { getGeminiClient } from '../gemini/client';

const VISION_PROMPT = `You are a screen analysis assistant. Given a screenshot, identify:
1. The application or website visible
2. The specific UI state (e.g. "AWS Console → EC2 → Launch Instance wizard, step 2 of 4")
3. Any visible options, buttons, or decision points the user can interact with
4. The most likely goal the user is trying to accomplish

Respond ONLY with valid JSON matching this exact shape:
{
  "app": "string — name of the application or website",
  "screenState": "string — specific page/section/wizard step visible",
  "visibleOptions": ["array of visible actions/buttons/options"],
  "likelyUserGoal": "string — what the user is probably trying to do"
}`;

export async function describeScreen(base64DataUrl: string): Promise<ScreenDescription> {
  // Strip the data URL prefix (e.g. "data:image/jpeg;base64,") — Gemini wants raw base64
  const base64 = base64DataUrl.split(',')[1];

  const model = getGeminiClient().getGenerativeModel({ model: 'gemini-2.5-flash-lite' });

  const result = await model.generateContent({
    contents: [
      {
        role: 'user',
        parts: [
          { text: VISION_PROMPT },
          { inlineData: { mimeType: 'image/jpeg', data: base64 } },
        ],
      },
    ],
  });

  const text = result.response.text();

  // Gemini may wrap JSON in markdown fences — extract the object
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error(`Gemini vision returned no JSON: ${text}`);
  return JSON.parse(jsonMatch[0]) as ScreenDescription;
}

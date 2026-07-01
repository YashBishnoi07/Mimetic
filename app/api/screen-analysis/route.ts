import { NextResponse } from 'next/server';
import { describeScreen } from '@/lib/openai/vision';
import { embedText } from '@/lib/openai/embeddings';
import { retrieveChunks } from '@/lib/rag/retrieve';

export async function POST(request: Request) {
  const { image, personaId: _personaId, docNamespace, previousScreenState } = await request.json() as {
    image: string;
    personaId: string;
    docNamespace: string;
    previousScreenState?: string;
  };

  if (!image || !docNamespace) {
    return NextResponse.json({ error: 'image and docNamespace are required' }, { status: 400 });
  }

  const screenDesc = await describeScreen(image);

  const queryText = `${screenDesc.app} ${screenDesc.screenState} ${screenDesc.likelyUserGoal}`;
  const embedding = await embedText(queryText);
  const chunks = await retrieveChunks(embedding, docNamespace);

  const contextBlock = [
    `[Screen Context]`,
    `App: ${screenDesc.app}`,
    `State: ${screenDesc.screenState}`,
    `User goal: ${screenDesc.likelyUserGoal}`,
    screenDesc.visibleOptions.length
      ? `Visible options: ${screenDesc.visibleOptions.join(', ')}`
      : '',
    chunks.length
      ? `\n[Relevant Documentation]\n${chunks.map((c) => c.content).join('\n---\n')}`
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  // A "meaningful change" is defined as the screen state text differing from the previous one.
  // Simple string comparison is intentional — exact matches (same page, no navigation) don't trigger respond.
  const changed =
    !previousScreenState ||
    previousScreenState.trim() !== screenDesc.screenState.trim();

  return NextResponse.json({ screenState: screenDesc.screenState, contextBlock, changed });
}

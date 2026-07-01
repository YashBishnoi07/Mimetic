import { getGeminiClient } from '../gemini/client';

// gemini-embedding-2 produces 3072-dimensional vectors
export async function embedText(text: string): Promise<number[]> {
  const model = getGeminiClient().getGenerativeModel({ model: 'gemini-embedding-2' });
  const result = await model.embedContent(text);
  return result.embedding.values;
}

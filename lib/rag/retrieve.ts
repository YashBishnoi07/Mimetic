import { createServerClient } from '@/lib/supabase/server';

export type KnowledgeChunk = {
  id: string;
  content: string;
  source: string | null;
  similarity: number;
};

export async function retrieveChunks(
  embedding: number[],
  namespace: string,
  k = 5
): Promise<KnowledgeChunk[]> {
  const supabase = createServerClient();
  const { data, error } = await supabase.rpc('match_documents', {
    query_embedding: embedding,
    namespace,
    match_count: k,
  });

  if (error) throw new Error(`RAG retrieval failed: ${error.message}`);
  return (data ?? []) as KnowledgeChunk[];
}

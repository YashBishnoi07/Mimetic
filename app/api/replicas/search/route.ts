import { NextResponse } from 'next/server';
import { embedText } from '@/lib/openai/embeddings';
import { createServerClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  const { query } = await request.json() as { query: string };

  if (!query) {
    return NextResponse.json({ error: 'query is required' }, { status: 400 });
  }

  const embedding = await embedText(query);
  const supabase = createServerClient();

  const { data, error } = await supabase.rpc('match_replicas', {
    query_embedding: embedding,
    match_count: 10,
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ replicas: data ?? [] });
}

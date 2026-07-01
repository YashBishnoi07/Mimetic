#!/usr/bin/env tsx
import { createClient } from '@supabase/supabase-js';
import { GoogleGenerativeAI } from '@google/generative-ai';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY!);

async function embedText(text: string): Promise<number[]> {
  const model = genAI.getGenerativeModel({ model: 'gemini-embedding-2' });
  const result = await model.embedContent(text);
  return result.embedding.values;
}

async function fetchTavusReplicas() {
  const res = await fetch('https://tavusapi.com/v2/replicas', {
    headers: { 'x-api-key': process.env.TAVUS_API_KEY! },
  });
  if (!res.ok) throw new Error(`Tavus replicas fetch failed: ${res.status}`);
  const json = await res.json();
  return Array.isArray(json) ? json : (json.data ?? []);
}

async function main() {
  console.log('Fetching replicas from Tavus...');
  const replicas = await fetchTavusReplicas();
  console.log(`Found ${replicas.length} replicas. Embedding and upserting...`);

  for (const replica of replicas) {
    const description =
      replica.replica_description ??
      replica.description ??
      replica.replica_name ??
      replica.name ??
      'AI video persona';

    const name = replica.replica_name ?? replica.name ?? 'Unknown';
    const thumbnailUrl =
      replica.thumbnail_video_url ??
      replica.thumbnail_image_url ??
      replica.thumbnail_url ??
      null;

    const embedding = await embedText(description);

    const { error } = await supabase.from('replicas').upsert(
      {
        tavus_replica_id: replica.replica_id,
        name,
        description,
        thumbnail_url: thumbnailUrl,
        embedding,
      },
      { onConflict: 'tavus_replica_id' }
    );

    if (error) {
      console.error(`  ✗ ${name}:`, error.message);
    } else {
      console.log(`  ✓ ${name}`);
    }
  }

  console.log('Replica seeding complete.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

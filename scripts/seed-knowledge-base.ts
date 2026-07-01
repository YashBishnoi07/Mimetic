#!/usr/bin/env tsx
import { createClient } from '@supabase/supabase-js';
import { GoogleGenerativeAI } from '@google/generative-ai';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY!);

const CHUNK_SIZE = 500;
const CHUNK_OVERLAP = 50;

function chunkText(text: string): string[] {
  const words = text.split(/\s+/);
  const chunks: string[] = [];

  for (let i = 0; i < words.length; i += CHUNK_SIZE - CHUNK_OVERLAP) {
    const chunk = words.slice(i, i + CHUNK_SIZE).join(' ');
    if (chunk.trim()) chunks.push(chunk);
    if (i + CHUNK_SIZE >= words.length) break;
  }

  return chunks;
}

async function embedText(text: string): Promise<number[]> {
  const model = genAI.getGenerativeModel({ model: 'gemini-embedding-2' });
  const result = await model.embedContent(text);
  return result.embedding.values;
}

function parseArgs() {
  const args = process.argv.slice(2);
  let dir = './docs';
  let namespace = 'general';

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--dir' && args[i + 1]) dir = args[++i];
    if (args[i] === '--namespace' && args[i + 1]) namespace = args[++i];
  }

  return { dir, namespace };
}

async function main() {
  const { dir, namespace } = parseArgs();
  const absDir = path.resolve(process.cwd(), dir);

  if (!fs.existsSync(absDir)) {
    console.error(`Directory not found: ${absDir}`);
    process.exit(1);
  }

  const files = fs
    .readdirSync(absDir)
    .filter((f) => /\.(md|txt)$/.test(f))
    .map((f) => path.join(absDir, f));

  console.log(`Found ${files.length} files in ${absDir}. Namespace: ${namespace}`);

  for (const filePath of files) {
    const content = fs.readFileSync(filePath, 'utf-8');
    const chunks = chunkText(content);
    const source = path.basename(filePath);
    console.log(`  Processing ${source}: ${chunks.length} chunks`);

    for (const chunk of chunks) {
      const embedding = await embedText(chunk);
      const { error } = await supabase.from('knowledge_documents').insert({
        doc_namespace: namespace,
        content: chunk,
        embedding,
        source,
      });
      if (error) console.error(`    ✗ chunk from ${source}:`, error.message);
    }

    console.log(`    ✓ ${source}`);
  }

  console.log('Knowledge base seeding complete.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

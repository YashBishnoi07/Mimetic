import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';
import { createPersona } from '@/lib/tavus/client';

export async function GET() {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from('personas')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const body = await request.json();
  const { name, systemPrompt, replicaId, replicaName } = body as {
    name: string;
    systemPrompt: string;
    replicaId?: string;
    replicaName?: string;
  };

  if (!name || !systemPrompt) {
    return NextResponse.json({ error: 'name and systemPrompt are required' }, { status: 400 });
  }

  let tavusPersona;
  try {
    tavusPersona = await createPersona({ name, systemPrompt, replicaId });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 502 });
  }

  const supabase = createServerClient();
  const { data, error } = await supabase
    .from('personas')
    .insert({
      tavus_persona_id: tavusPersona.persona_id,
      name,
      system_prompt: systemPrompt,
      replica_id: replicaId ?? null,
      replica_name: replicaName ?? null,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}

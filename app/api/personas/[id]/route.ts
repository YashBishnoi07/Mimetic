import { NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';
import { deletePersona } from '@/lib/tavus/client';

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = createServerClient();

  const { data: persona, error: fetchError } = await supabase
    .from('personas')
    .select('tavus_persona_id')
    .eq('id', id)
    .single();

  if (fetchError || !persona) {
    return NextResponse.json({ error: 'Persona not found' }, { status: 404 });
  }

  try {
    await deletePersona(persona.tavus_persona_id);
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 502 });
  }

  const { error } = await supabase.from('personas').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return new NextResponse(null, { status: 204 });
}

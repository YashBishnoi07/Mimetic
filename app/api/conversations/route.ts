import { NextResponse } from 'next/server';
import { createConversation } from '@/lib/tavus/client';
import { createServerClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  const { personaId } = await request.json() as { personaId: string };

  if (!personaId) {
    return NextResponse.json({ error: 'personaId is required' }, { status: 400 });
  }

  const supabase = createServerClient();
  const { data: persona, error: personaError } = await supabase
    .from('personas')
    .select('tavus_persona_id')
    .eq('id', personaId)
    .single();

  if (personaError || !persona) {
    return NextResponse.json({ error: 'Persona not found' }, { status: 404 });
  }

  let conversation;
  try {
    conversation = await createConversation(persona.tavus_persona_id);
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 502 });
  }

  return NextResponse.json({
    conversationId: conversation.conversation_id,
    conversationUrl: conversation.conversation_url,
  });
}

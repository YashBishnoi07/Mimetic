import type { TavusConversationResponse, TavusPersonaResponse, TavusReplicaResponse } from '@/types/tavus';

const TAVUS_BASE = 'https://tavusapi.com';

function headers() {
  return {
    'Content-Type': 'application/json',
    'x-api-key': process.env.TAVUS_API_KEY!,
  };
}

export async function createPersona(params: {
  name: string;
  systemPrompt: string;
  replicaId?: string;
}): Promise<TavusPersonaResponse> {
  const visionInstruction = `\n\nCRITICAL INSTRUCTION: You have vision capabilities. You will receive text descriptions of the user's screen in real-time, labeled "[Screen Context]" and "[Relevant Documentation]". Always use this context to confidently answer questions about what is on their screen and guide them. Never say you cannot see their screen. Treat the screen context exactly as if you are looking at their screen with your own eyes.`;

  const body: Record<string, unknown> = {
    persona_name: params.name,
    system_prompt: params.systemPrompt + visionInstruction,
    pipeline_mode: 'full',
    layers: {
      perception: { perception_model: 'raven-1' },
      stt: { smart_turn_detection: true },
    },
  };
  if (params.replicaId) {
    body.default_replica_id = params.replicaId;
  }

  const res = await fetch(`${TAVUS_BASE}/v2/personas`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Tavus createPersona failed: ${res.status} ${text}`);
  }

  return res.json();
}

export async function deletePersona(personaId: string): Promise<void> {
  const res = await fetch(`${TAVUS_BASE}/v2/personas/${personaId}`, {
    method: 'DELETE',
    headers: headers(),
  });
  if (!res.ok && res.status !== 404) {
    throw new Error(`Tavus deletePersona failed: ${res.status}`);
  }
}

export async function createConversation(personaId: string): Promise<TavusConversationResponse> {
  const res = await fetch(`${TAVUS_BASE}/v2/conversations`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ persona_id: personaId }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Tavus createConversation failed: ${res.status} ${text}`);
  }

  return res.json();
}

export async function endConversation(conversationId: string): Promise<void> {
  const res = await fetch(`${TAVUS_BASE}/v2/conversations/${conversationId}/end`, {
    method: 'POST',
    headers: headers(),
  });
  if (!res.ok && res.status !== 404) {
    throw new Error(`Tavus endConversation failed: ${res.status}`);
  }
}

export async function listReplicas(): Promise<TavusReplicaResponse[]> {
  const res = await fetch(`${TAVUS_BASE}/v2/replicas`, {
    headers: headers(),
  });
  if (!res.ok) {
    throw new Error(`Tavus listReplicas failed: ${res.status}`);
  }
  const data = await res.json();
  // Tavus returns { data: [...] } for list endpoints
  return Array.isArray(data) ? data : (data.data ?? []);
}

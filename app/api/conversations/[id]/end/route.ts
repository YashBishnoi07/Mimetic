import { NextResponse } from 'next/server';
import { endConversation } from '@/lib/tavus/client';

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    await endConversation(id);
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 502 });
  }

  return new NextResponse(null, { status: 204 });
}

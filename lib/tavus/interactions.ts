import type DailyIframe from '@daily-co/daily-js';

type CallObject = ReturnType<typeof DailyIframe.createCallObject>;

export function appendContext(
  callObject: CallObject,
  conversationId: string,
  context: string
): void {
  callObject.sendAppMessage(
    {
      message_type: 'conversation',
      event_type: 'conversation.append_llm_context',
      conversation_id: conversationId,
      properties: { context },
    },
    '*'
  );
}

export function respondAs(
  callObject: CallObject,
  conversationId: string,
  text: string
): void {
  callObject.sendAppMessage(
    {
      message_type: 'conversation',
      event_type: 'conversation.respond',
      conversation_id: conversationId,
      properties: { text },
    },
    '*'
  );
}

export function echoText(
  callObject: CallObject,
  conversationId: string,
  text: string
): void {
  callObject.sendAppMessage(
    {
      message_type: 'conversation',
      event_type: 'conversation.echo',
      conversation_id: conversationId,
      properties: { modality: 'text', text, done: true },
    },
    '*'
  );
}

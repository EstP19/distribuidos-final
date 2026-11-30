import { reconcileMessages } from './chat-persistence-sync';
import { Message } from './chat-contracts';

describe('Chat Persistence Sync (CR-13-21)', () => {
  const localMessages: Message[] = [
    {
      id: 'm1',
      conversationId: 'c1',
      role: 'user',
      parts: [{ type: 'text', text: 'Consulta' }],
      createdAt: '2026-08-24T10:00:00Z',
      status: 'sent',
    },
    {
      id: 'm2-local-stream',
      conversationId: 'c1',
      role: 'assistant',
      parts: [{ type: 'text', text: 'Respuesta parcial' }],
      createdAt: '2026-08-24T10:01:00Z',
      status: 'pending',
    },
  ];

  const fetchedMessages: Message[] = [
    {
      id: 'm1',
      conversationId: 'c1',
      role: 'user',
      parts: [{ type: 'text', text: 'Consulta' }],
      createdAt: '2026-08-24T10:00:00Z',
      status: 'sent',
    },
    {
      id: 'm2-persisted',
      conversationId: 'c1',
      role: 'assistant',
      parts: [{ type: 'text', text: 'Respuesta completa y guardada' }],
      createdAt: '2026-08-24T10:01:00Z',
      status: 'sent',
    },
  ];

  test('reconcileMessages replaces pending/streamed local assistant message with persisted backend message', () => {
    const merged = reconcileMessages(localMessages, fetchedMessages);

    expect(merged.length).toBe(2);
    expect(merged[0].id).toBe('m1');
    expect(merged[1].id).toBe('m2-persisted');
    expect(merged[1].parts[0]).toEqual({ type: 'text', text: 'Respuesta completa y guardada' });
  });
});

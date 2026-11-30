import {
  parseConversation,
  parseMessage,
  parseStreamEvent,
  parseConversationPagination,
  Conversation,
  Message,
  StreamEvent,
} from './chat-contracts';

describe('Chat Contracts (CR-13-01)', () => {
  describe('parseConversation', () => {
    test('parses valid conversation object', () => {
      const input = {
        id: 'conv-123',
        title: 'Consulta sobre nutrición',
        childId: 'child-456',
        careSpaceId: 'cs-789',
        guardianId: 'guard-101',
        isPinned: true,
        isArchived: false,
        createdAt: '2026-08-24T12:00:00Z',
        updatedAt: '2026-08-24T12:05:00Z',
        lastMessageSnippet: '¿Cuándo iniciar papillas?',
      };

      const result = parseConversation(input);
      expect(result).not.toBeNull();
      expect(result?.id).toBe('conv-123');
      expect(result?.childId).toBe('child-456');
      expect(result?.isPinned).toBe(true);
      expect(result?.lastMessageSnippet).toBe('¿Cuándo iniciar papillas?');
    });

    test('returns null for malformed or non-object conversation', () => {
      expect(parseConversation(null)).toBeNull();
      expect(parseConversation('string')).toBeNull();
      expect(parseConversation({ id: 123 })).toBeNull();
      expect(parseConversation({ id: 'conv-1', title: 'test' })).toBeNull(); // missing required fields
    });
  });

  describe('parseMessage', () => {
    test('parses valid message with text part and widget part', () => {
      const input = {
        id: 'msg-001',
        conversationId: 'conv-123',
        role: 'assistant',
        parts: [
          { type: 'text', text: 'Aquí está el resumen de crecimiento:' },
          {
            type: 'widget',
            widgetId: 'w-1',
            name: 'growth_summary',
            version: '1.0.0',
            payload: { weightKg: 8.5, heightCm: 70 },
          },
        ],
        createdAt: '2026-08-24T12:01:00Z',
        status: 'sent',
        idempotencyKey: 'idem-1',
      };

      const result = parseMessage(input);
      expect(result).not.toBeNull();
      expect(result?.id).toBe('msg-001');
      expect(result?.role).toBe('assistant');
      expect(result?.parts.length).toBe(2);
      expect(result?.parts[0].type).toBe('text');
      expect(result?.parts[1].type).toBe('widget');
    });

    test('returns null for message with invalid role or missing parts', () => {
      expect(parseMessage({ id: 'msg-1', role: 'superadmin', parts: [] })).toBeNull();
      expect(parseMessage({ id: 'msg-1', role: 'user', parts: 'not-an-array' })).toBeNull();
    });
  });

  describe('parseStreamEvent', () => {
    test('parses delta stream event', () => {
      const input = {
        event: 'delta',
        conversationId: 'conv-123',
        messageId: 'msg-002',
        deltaText: ' Hola',
      };

      const result = parseStreamEvent(input);
      expect(result).not.toBeNull();
      expect(result?.event).toBe('delta');
      if (result?.event === 'delta') {
        expect(result.deltaText).toBe(' Hola');
      }
    });

    test('parses widget stream event', () => {
      const input = {
        event: 'widget',
        conversationId: 'conv-123',
        messageId: 'msg-002',
        widget: {
          type: 'widget',
          widgetId: 'w-2',
          name: 'vaccination_status',
          version: '1.0.0',
          payload: { upToDate: true },
        },
      };

      const result = parseStreamEvent(input);
      expect(result).not.toBeNull();
      expect(result?.event).toBe('widget');
    });

    test('parses done stream event', () => {
      const input = {
        event: 'done',
        conversationId: 'conv-123',
        messageId: 'msg-002',
      };

      const result = parseStreamEvent(input);
      expect(result).not.toBeNull();
      expect(result?.event).toBe('done');
    });

    test('parses error stream event', () => {
      const input = {
        event: 'error',
        conversationId: 'conv-123',
        messageId: 'msg-002',
        error: {
          code: 'RATE_LIMITED',
          message: 'Too many requests',
          safeMessage: 'Por favor espera unos momentos antes de enviar otro mensaje.',
        },
      };

      const result = parseStreamEvent(input);
      expect(result).not.toBeNull();
      expect(result?.event).toBe('error');
      if (result?.event === 'error') {
        expect(result.error.safeMessage).toContain('espera');
      }
    });

    test('returns null for invalid stream event', () => {
      expect(parseStreamEvent(null)).toBeNull();
      expect(parseStreamEvent({ event: 'unknown_type' })).toBeNull();
    });
  });

  describe('parseConversationPagination', () => {
    test('parses valid pagination response', () => {
      const input = {
        conversations: [
          {
            id: 'conv-1',
            title: 'Chat 1',
            childId: 'child-1',
            careSpaceId: 'cs-1',
            guardianId: 'g-1',
            isPinned: false,
            isArchived: false,
            createdAt: '2026-08-24T10:00:00Z',
            updatedAt: '2026-08-24T10:00:00Z',
          },
        ],
        hasMore: true,
        cursor: 'cursor-next-page',
      };

      const result = parseConversationPagination(input);
      expect(result).not.toBeNull();
      expect(result?.conversations.length).toBe(1);
      expect(result?.hasMore).toBe(true);
      expect(result?.cursor).toBe('cursor-next-page');
    });
  });
});

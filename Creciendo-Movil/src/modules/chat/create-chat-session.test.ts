import {
  buildCreateSessionRequest,
  deriveSessionTitleFromFirstMessage,
  createSessionInitialState,
} from './create-chat-session';

describe('Create Chat Session (CR-13-11)', () => {
  test('deriveSessionTitleFromFirstMessage derives clean title truncated to 40 chars', () => {
    expect(deriveSessionTitleFromFirstMessage('¿Cuándo debo iniciar la alimentación complementaria?')).toBe(
      '¿Cuándo debo iniciar la alimentación com...'
    );
    expect(deriveSessionTitleFromFirstMessage('Consulta vacunas')).toBe('Consulta vacunas');
  });

  test('buildCreateSessionRequest creates request with idempotency key and child scope', () => {
    const req = buildCreateSessionRequest({
      childId: 'child-123',
      careSpaceId: 'cs-456',
      firstMessageText: 'Hola, consulta de fiebre',
    });

    expect(req).not.toBeNull();
    expect(req?.childId).toBe('child-123');
    expect(req?.careSpaceId).toBe('cs-456');
    expect(req?.firstMessageText).toBe('Hola, consulta de fiebre');
    expect(req?.idempotencyKey).toContain('create-session-child-123');
  });

  test('buildCreateSessionRequest returns null if message is empty', () => {
    const req = buildCreateSessionRequest({
      childId: 'child-123',
      careSpaceId: 'cs-456',
      firstMessageText: '   ',
    });
    expect(req).toBeNull();
  });

  test('createSessionInitialState constructs initial Conversation and user Message', () => {
    const req = buildCreateSessionRequest({
      childId: 'child-123',
      careSpaceId: 'cs-456',
      firstMessageText: 'Consulta sobre talla',
      guardianId: 'g-1',
    })!;

    const { conversation, firstMessage } = createSessionInitialState(req, 'conv-new');

    expect(conversation.id).toBe('conv-new');
    expect(conversation.childId).toBe('child-123');
    expect(firstMessage.role).toBe('user');
    expect(firstMessage.parts[0].type).toBe('text');
    if (firstMessage.parts[0].type === 'text') {
      expect(firstMessage.parts[0].text).toBe('Consulta sobre talla');
    }
  });
});

import {
  validateConversationTitle,
  createRenamePayload,
  applyRenameToConversation,
} from './rename-conversation';
import { Conversation } from './chat-contracts';

describe('Rename Conversation (CR-13-07)', () => {
  const dummyConv: Conversation = {
    id: 'conv-1',
    title: 'Nombre Original',
    childId: 'child-1',
    careSpaceId: 'cs-1',
    guardianId: 'g-1',
    isPinned: false,
    isArchived: false,
    createdAt: '2026-08-24T10:00:00Z',
    updatedAt: '2026-08-24T10:00:00Z',
  };

  test('validateConversationTitle validates length boundaries', () => {
    expect(validateConversationTitle('')).toEqual({ isValid: false, error: 'El título no puede estar vacío.' });
    expect(validateConversationTitle('   ')).toEqual({ isValid: false, error: 'El título no puede estar vacío.' });
    expect(validateConversationTitle('a'.repeat(101))).toEqual({
      isValid: false,
      error: 'El título no puede exceder los 100 caracteres.',
    });
    expect(validateConversationTitle('Nuevo Título')).toEqual({ isValid: true, sanitizedTitle: 'Nuevo Título' });
  });

  test('createRenamePayload creates request payload with idempotency key', () => {
    const payload = createRenamePayload('conv-1', '  Nuevo Nombre  ');
    expect(payload).not.toBeNull();
    expect(payload?.conversationId).toBe('conv-1');
    expect(payload?.title).toBe('Nuevo Nombre');
    expect(payload?.idempotencyKey).toContain('rename-conv-1');
  });

  test('applyRenameToConversation updates conversation object immutably', () => {
    const updated = applyRenameToConversation(dummyConv, 'Título Actualizado');
    expect(updated.title).toBe('Título Actualizado');
    expect(updated.id).toBe('conv-1');
    expect(dummyConv.title).toBe('Nombre Original'); // immutable
  });
});

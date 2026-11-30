import {
  createDeleteRequestPayload,
  removeConversationFromList,
  shouldClearDetailOnDelete,
} from './delete-conversation';
import { Conversation } from './chat-contracts';

describe('Delete Conversation (CR-13-10)', () => {
  const dummyConv: Conversation = {
    id: 'c1',
    title: 'Consulta nutrición',
    childId: 'child-1',
    careSpaceId: 'cs-1',
    guardianId: 'g-1',
    isPinned: false,
    isArchived: false,
    createdAt: '2026-08-24T10:00:00Z',
    updatedAt: '2026-08-24T10:00:00Z',
  };

  test('createDeleteRequestPayload generates payload with idempotency key', () => {
    const payload = createDeleteRequestPayload('c1');
    expect(payload.conversationId).toBe('c1');
    expect(payload.idempotencyKey).toContain('delete-c1');
  });

  test('removeConversationFromList filters out deleted conversation', () => {
    const list = [dummyConv, { ...dummyConv, id: 'c2' }];
    const result = removeConversationFromList(list, 'c1');

    expect(result.length).toBe(1);
    expect(result[0].id).toBe('c2');
  });

  test('shouldClearDetailOnDelete returns true if active conversation matches deleted id', () => {
    expect(shouldClearDetailOnDelete('c1', 'c1')).toBe(true);
    expect(shouldClearDetailOnDelete('c2', 'c1')).toBe(false);
    expect(shouldClearDetailOnDelete(null, 'c1')).toBe(false);
  });
});

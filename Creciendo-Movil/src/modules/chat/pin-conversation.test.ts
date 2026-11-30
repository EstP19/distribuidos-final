import {
  canPinConversation,
  togglePinState,
  createPinRequestPayload,
} from './pin-conversation';
import { Conversation } from './chat-contracts';

describe('Pin Conversation (CR-13-08)', () => {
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

  test('canPinConversation limits pinned count to max 5 per child', () => {
    expect(canPinConversation(0, 5)).toBe(true);
    expect(canPinConversation(4, 5)).toBe(true);
    expect(canPinConversation(5, 5)).toBe(false);
  });

  test('togglePinState toggles isPinned field immutably', () => {
    const pinned = togglePinState(dummyConv, true);
    expect(pinned.isPinned).toBe(true);
    expect(dummyConv.isPinned).toBe(false);

    const unpinned = togglePinState(pinned, false);
    expect(unpinned.isPinned).toBe(false);
  });

  test('createPinRequestPayload builds payload with idempotency key', () => {
    const payload = createPinRequestPayload('c1', true);
    expect(payload.conversationId).toBe('c1');
    expect(payload.isPinned).toBe(true);
    expect(payload.idempotencyKey).toContain('pin-c1');
  });
});

import {
  toggleArchiveState,
  createArchiveRequestPayload,
  filterActiveConversations,
  filterArchivedConversations,
} from './archive-conversation';
import { Conversation } from './chat-contracts';

describe('Archive Conversation (CR-13-09)', () => {
  const activeConv: Conversation = {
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

  const archivedConv: Conversation = {
    id: 'c2',
    title: 'Consulta vacunas 3 meses',
    childId: 'child-1',
    careSpaceId: 'cs-1',
    guardianId: 'g-1',
    isPinned: false,
    isArchived: true,
    createdAt: '2026-08-24T09:00:00Z',
    updatedAt: '2026-08-24T09:00:00Z',
  };

  test('toggleArchiveState toggles isArchived field immutably', () => {
    const archived = toggleArchiveState(activeConv, true);
    expect(archived.isArchived).toBe(true);
    expect(activeConv.isArchived).toBe(false);

    const unarchived = toggleArchiveState(archivedConv, false);
    expect(unarchived.isArchived).toBe(false);
  });

  test('createArchiveRequestPayload creates request payload with idempotency key', () => {
    const payload = createArchiveRequestPayload('c1', true);
    expect(payload.conversationId).toBe('c1');
    expect(payload.isArchived).toBe(true);
    expect(payload.idempotencyKey).toContain('archive-c1');
  });

  test('filterActiveConversations and filterArchivedConversations separate list items correctly', () => {
    const list = [activeConv, archivedConv];
    const active = filterActiveConversations(list);
    const archived = filterArchivedConversations(list);

    expect(active.length).toBe(1);
    expect(active[0].id).toBe('c1');
    expect(archived.length).toBe(1);
    expect(archived[0].id).toBe('c2');
  });
});

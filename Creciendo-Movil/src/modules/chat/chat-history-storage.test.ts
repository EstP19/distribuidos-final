import { ChatHistoryStorage } from './chat-history-storage';
import { Conversation, Message } from './chat-contracts';

describe('ChatHistoryStorage', () => {
  const childId = 'child-test-123';
  const dummyConv: Conversation = {
    id: 'conv-test-1',
    title: 'Consulta sobre vacunas',
    childId,
    careSpaceId: 'cs-1',
    guardianId: 'g-1',
    isPinned: false,
    isArchived: false,
    createdAt: '2026-09-10T10:00:00Z',
    updatedAt: '2026-09-10T10:00:00Z',
  };

  const dummyMessages: Message[] = [
    {
      id: 'm1',
      conversationId: 'conv-test-1',
      role: 'user',
      parts: [{ type: 'text', text: '¿Qué vacuna toca a los 2 meses?' }],
      createdAt: '2026-09-10T10:00:00Z',
      status: 'sent',
    },
  ];

  beforeEach(async () => {
    await ChatHistoryStorage.clearChildHistory(childId);
  });

  test('saves and retrieves conversations and messages for a child', async () => {
    await ChatHistoryStorage.saveConversation(childId, dummyConv, dummyMessages);

    const conversations = await ChatHistoryStorage.getConversations(childId);
    expect(conversations.length).toBeGreaterThanOrEqual(1);
    expect(conversations[0].id).toBe('conv-test-1');

    const messages = await ChatHistoryStorage.getMessages('conv-test-1');
    expect(messages).toHaveLength(1);
    expect(messages[0].id).toBe('m1');
  });

  test('deletes a conversation and its messages', async () => {
    await ChatHistoryStorage.saveConversation(childId, dummyConv, dummyMessages);
    await ChatHistoryStorage.deleteConversation(childId, 'conv-test-1');

    const conversations = await ChatHistoryStorage.getConversations(childId);
    expect(conversations.find((c) => c.id === 'conv-test-1')).toBeUndefined();

    const messages = await ChatHistoryStorage.getMessages('conv-test-1');
    expect(messages).toHaveLength(0);
  });
});

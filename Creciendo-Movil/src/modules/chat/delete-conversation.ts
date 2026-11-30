import { Conversation } from './chat-contracts';

export interface DeleteRequestPayload {
  conversationId: string;
  idempotencyKey: string;
}

export function createDeleteRequestPayload(conversationId: string): DeleteRequestPayload {
  return {
    conversationId,
    idempotencyKey: `delete-${conversationId}-${Date.now()}`,
  };
}

export function removeConversationFromList(
  conversations: Conversation[],
  conversationId: string
): Conversation[] {
  return conversations.filter((c) => c.id !== conversationId);
}

export function shouldClearDetailOnDelete(
  activeConversationId: string | null | undefined,
  deletedConversationId: string
): boolean {
  return activeConversationId === deletedConversationId;
}

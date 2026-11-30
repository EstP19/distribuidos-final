import { Conversation } from './chat-contracts';

export interface ArchiveRequestPayload {
  conversationId: string;
  isArchived: boolean;
  idempotencyKey: string;
}

export function toggleArchiveState(
  conversation: Conversation,
  targetArchiveState?: boolean
): Conversation {
  const newArchiveState =
    typeof targetArchiveState === 'boolean' ? targetArchiveState : !conversation.isArchived;

  return {
    ...conversation,
    isArchived: newArchiveState,
    updatedAt: new Date().toISOString(),
  };
}

export function createArchiveRequestPayload(
  conversationId: string,
  isArchived: boolean
): ArchiveRequestPayload {
  return {
    conversationId,
    isArchived,
    idempotencyKey: `archive-${conversationId}-${isArchived ? 'true' : 'false'}-${Date.now()}`,
  };
}

export function filterActiveConversations(conversations: Conversation[]): Conversation[] {
  return conversations.filter((c) => !c.isArchived);
}

export function filterArchivedConversations(conversations: Conversation[]): Conversation[] {
  return conversations.filter((c) => c.isArchived);
}

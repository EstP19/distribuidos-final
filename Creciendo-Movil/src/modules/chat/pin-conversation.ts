import { Conversation } from './chat-contracts';

export interface PinRequestPayload {
  conversationId: string;
  isPinned: boolean;
  idempotencyKey: string;
}

export const MAX_PINNED_CONVERSATIONS = 5;

export function canPinConversation(
  currentPinnedCount: number,
  maxLimit: number = MAX_PINNED_CONVERSATIONS
): boolean {
  return currentPinnedCount < maxLimit;
}

export function togglePinState(
  conversation: Conversation,
  targetPinnedState?: boolean
): Conversation {
  const newPinnedState =
    typeof targetPinnedState === 'boolean' ? targetPinnedState : !conversation.isPinned;

  return {
    ...conversation,
    isPinned: newPinnedState,
    updatedAt: new Date().toISOString(),
  };
}

export function createPinRequestPayload(
  conversationId: string,
  isPinned: boolean
): PinRequestPayload {
  return {
    conversationId,
    isPinned,
    idempotencyKey: `pin-${conversationId}-${isPinned ? 'true' : 'false'}-${Date.now()}`,
  };
}

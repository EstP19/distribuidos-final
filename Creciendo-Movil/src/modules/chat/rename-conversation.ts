import { Conversation } from './chat-contracts';

export interface RenameValidationResult {
  isValid: boolean;
  sanitizedTitle?: string;
  error?: string;
}

export interface RenameRequestPayload {
  conversationId: string;
  title: string;
  idempotencyKey: string;
}

export function validateConversationTitle(title: string): RenameValidationResult {
  const sanitized = title.trim();
  if (sanitized.length === 0) {
    return { isValid: false, error: 'El título no puede estar vacío.' };
  }
  if (sanitized.length > 100) {
    return { isValid: false, error: 'El título no puede exceder los 100 caracteres.' };
  }
  return { isValid: true, sanitizedTitle: sanitized };
}

export function createRenamePayload(
  conversationId: string,
  newTitle: string
): RenameRequestPayload | null {
  const validation = validateConversationTitle(newTitle);
  if (!validation.isValid || !validation.sanitizedTitle) {
    return null;
  }

  return {
    conversationId,
    title: validation.sanitizedTitle,
    idempotencyKey: `rename-${conversationId}-${Date.now()}`,
  };
}

export function applyRenameToConversation(
  conversation: Conversation,
  newTitle: string
): Conversation {
  const validation = validateConversationTitle(newTitle);
  const titleToApply = validation.isValid && validation.sanitizedTitle ? validation.sanitizedTitle : conversation.title;

  return {
    ...conversation,
    title: titleToApply,
    updatedAt: new Date().toISOString(),
  };
}

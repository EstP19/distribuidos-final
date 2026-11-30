import { Conversation, Message, Attachment } from './chat-contracts';

export interface CreateSessionParams {
  childId: string;
  careSpaceId: string;
  firstMessageText: string;
  guardianId?: string;
  attachments?: Attachment[];
}

export interface CreateSessionRequest {
  childId: string;
  careSpaceId: string;
  guardianId?: string;
  firstMessageText: string;
  attachments?: Attachment[];
  idempotencyKey: string;
  derivedTitle: string;
}

export function deriveSessionTitleFromFirstMessage(text: string): string {
  const sanitized = text.trim();
  if (sanitized.length <= 40) return sanitized;
  return sanitized.slice(0, 40) + '...';
}

export function buildCreateSessionRequest(
  params: CreateSessionParams
): CreateSessionRequest | null {
  const sanitizedMsg = params.firstMessageText.trim();
  if (!sanitizedMsg) return null;

  const derivedTitle = deriveSessionTitleFromFirstMessage(sanitizedMsg);
  const idempotencyKey = `create-session-${params.childId}-${Date.now()}`;

  return {
    childId: params.childId,
    careSpaceId: params.careSpaceId,
    guardianId: params.guardianId,
    firstMessageText: sanitizedMsg,
    attachments: params.attachments,
    idempotencyKey,
    derivedTitle,
  };
}

export function createSessionInitialState(
  request: CreateSessionRequest,
  assignedConversationId: string
): { conversation: Conversation; firstMessage: Message } {
  const now = new Date().toISOString();

  const conversation: Conversation = {
    id: assignedConversationId,
    title: request.derivedTitle,
    childId: request.childId,
    careSpaceId: request.careSpaceId,
    guardianId: request.guardianId ?? 'guardian-active',
    isPinned: false,
    isArchived: false,
    createdAt: now,
    updatedAt: now,
    lastMessageSnippet: request.firstMessageText,
  };

  const firstMessage: Message = {
    id: `msg-${Date.now()}`,
    conversationId: assignedConversationId,
    role: 'user',
    parts: [{ type: 'text', text: request.firstMessageText }],
    attachments: request.attachments,
    createdAt: now,
    status: 'sent',
    idempotencyKey: `${request.idempotencyKey}-first-msg`,
  };

  return { conversation, firstMessage };
}

import { Attachment } from './chat-contracts';

export interface SendMessageParams {
  conversationId: string;
  childId: string;
  text: string;
  attachments?: Attachment[];
  customIdempotencyKey?: string;
}

export interface SendMessagePayload {
  conversationId: string;
  childId: string;
  text: string;
  attachments?: Attachment[];
  idempotencyKey: string;
  sentAt: string;
}

export function buildSendMessagePayload(params: SendMessageParams): SendMessagePayload | null {
  const sanitizedText = params.text.trim();
  if (!sanitizedText && (!params.attachments || params.attachments.length === 0)) {
    return null;
  }

  const idempotencyKey =
    params.customIdempotencyKey ?? `send-${params.conversationId}-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

  return {
    conversationId: params.conversationId,
    childId: params.childId,
    text: sanitizedText,
    attachments: params.attachments,
    idempotencyKey,
    sentAt: new Date().toISOString(),
  };
}

export class SendMessageGuard {
  private activeKeys = new Set<string>();

  public canSubmit(idempotencyKey: string): boolean {
    return !this.activeKeys.has(idempotencyKey);
  }

  public markSubmitted(idempotencyKey: string): void {
    this.activeKeys.add(idempotencyKey);
  }

  public clearKey(idempotencyKey: string): void {
    this.activeKeys.delete(idempotencyKey);
  }

  public reset(): void {
    this.activeKeys.clear();
  }
}

export interface ResumeParams {
  conversationId: string;
  lastSequence?: number;
  lastMessageId?: string;
}

export function buildResumeUrlParams(params: ResumeParams): string {
  const parts: string[] = [];
  if (typeof params.lastSequence === 'number') {
    parts.push(`lastSequence=${params.lastSequence}`);
  }
  if (params.lastMessageId) {
    parts.push(`lastMessageId=${encodeURIComponent(params.lastMessageId)}`);
  }
  return parts.join('&');
}

export class StreamResumeTracker {
  private conversationId: string;
  private processedSequences = new Set<number>();
  private maxSequence = 0;

  constructor(conversationId: string) {
    this.conversationId = conversationId;
  }

  public shouldProcessSequence(sequence: number): boolean {
    return !this.processedSequences.has(sequence);
  }

  public recordSequence(sequence: number): void {
    this.processedSequences.add(sequence);
    if (sequence > this.maxSequence) {
      this.maxSequence = sequence;
    }
  }

  public getMaxSequence(): number {
    return this.maxSequence;
  }

  public getConversationId(): string {
    return this.conversationId;
  }

  public reset(): void {
    this.processedSequences.clear();
    this.maxSequence = 0;
  }
}

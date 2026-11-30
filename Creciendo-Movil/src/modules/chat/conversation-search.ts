import { Conversation } from './chat-contracts';

export interface SearchRequestToken {
  token: number;
  query: string;
  childId: string;
  timestamp: number;
}

export interface StaleCheckParams {
  activeToken: number;
  responseToken: number;
  activeChildId: string;
  responseChildId: string;
}

export function isStaleSearchRequest(params: StaleCheckParams): boolean {
  if (params.activeChildId !== params.responseChildId) return true;
  if (params.responseToken < params.activeToken) return true;
  return false;
}

export function mergeSearchResults(
  existingList: Conversation[],
  incomingList: Conversation[]
): Conversation[] {
  const map = new Map<string, Conversation>();

  for (const item of existingList) {
    map.set(item.id, item);
  }

  for (const item of incomingList) {
    map.set(item.id, item);
  }

  const combined = Array.from(map.values());

  return combined.sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });
}

export class ConversationSearchService {
  private currentChildId: string;
  private currentToken = 0;

  constructor(childId: string) {
    this.currentChildId = childId;
  }

  public setChildId(childId: string): void {
    this.currentChildId = childId;
    this.currentToken += 1;
  }

  public createSearchRequest(query: string): SearchRequestToken {
    this.currentToken += 1;
    return {
      token: this.currentToken,
      query: query.trim(),
      childId: this.currentChildId,
      timestamp: Date.now(),
    };
  }

  public isCurrentToken(token: number): boolean {
    return this.currentToken === token;
  }

  public getCurrentChildId(): string {
    return this.currentChildId;
  }
}

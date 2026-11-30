export interface DraftScope {
  guardianId: string;
  careSpaceId: string;
  childId: string;
}

export type DraftStatus = 'draft' | 'pending_sync';

export interface LocalDraft<TData = unknown> {
  draftId: string;
  draftType: string;
  scope: DraftScope;
  version: string;
  status: DraftStatus;
  createdAt: string;
  updatedAt: string;
  expiresAt?: string;
  data: TData;
}

export class CreciendoLocalDrafts {
  private drafts = new Map<string, LocalDraft>();

  private buildKey(scope: DraftScope, draftType: string, draftId: string): string {
    if (!scope.guardianId || !scope.careSpaceId || !scope.childId) {
      throw new Error('[LocalDrafts] Guardian, Care Space, and Child IDs are required.');
    }
    return `${scope.guardianId}:${scope.careSpaceId}:${scope.childId}:${draftType}:${draftId}`;
  }

  public saveDraft<TData>(
    scope: DraftScope,
    draftType: string,
    draftId: string,
    data: TData,
    options: { status?: DraftStatus; ttlMs?: number; version?: string } = {}
  ): LocalDraft<TData> {
    const key = this.buildKey(scope, draftType, draftId);
    const now = new Date();
    const version = options.version || '1.0';
    const status = options.status || 'draft';

    let expiresAt: string | undefined;
    if (options.ttlMs) {
      expiresAt = new Date(now.getTime() + options.ttlMs).toISOString();
    }

    const draft: LocalDraft<TData> = {
      draftId,
      draftType,
      scope: { ...scope },
      version,
      status,
      createdAt: this.drafts.get(key)?.createdAt || now.toISOString(),
      updatedAt: now.toISOString(),
      expiresAt,
      data,
    };

    this.drafts.set(key, draft as LocalDraft);
    return draft;
  }

  public getDraft<TData>(scope: DraftScope, draftType: string, draftId: string): LocalDraft<TData> | null {
    const key = this.buildKey(scope, draftType, draftId);
    const draft = this.drafts.get(key);
    if (!draft) return null;

    // Check expiration
    if (draft.expiresAt && new Date(draft.expiresAt).getTime() < Date.now()) {
      this.drafts.delete(key);
      return null;
    }

    return draft as LocalDraft<TData>;
  }

  public deleteDraft(scope: DraftScope, draftType: string, draftId: string): boolean {
    const key = this.buildKey(scope, draftType, draftId);
    return this.drafts.delete(key);
  }

  public clearChildDrafts(childId: string): number {
    let deleted = 0;
    for (const [key, draft] of Array.from(this.drafts.entries())) {
      if (draft.scope.childId === childId) {
        this.drafts.delete(key);
        deleted++;
      }
    }
    return deleted;
  }

  public clearAll(): void {
    this.drafts.clear();
  }

  public activeDraftCount(): number {
    return this.drafts.size;
  }
}

let defaultLocalDraftsInstance: CreciendoLocalDrafts | null = null;

export function getLocalDrafts(): CreciendoLocalDrafts {
  if (!defaultLocalDraftsInstance) {
    defaultLocalDraftsInstance = new CreciendoLocalDrafts();
  }
  return defaultLocalDraftsInstance;
}

export function resetLocalDraftsInstance(): void {
  defaultLocalDraftsInstance = null;
}

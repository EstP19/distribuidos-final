export interface PersistedAppState {
  activeChildId?: string | null;
  pendingStreamId?: string | null;
  draftText?: string;
}

export interface RestoredAppState {
  activeChildId: string | null;
  pendingStreamId: null;
  draftText: string;
  isRestoredSafely: boolean;
}

export function restoreApplicationLifecycleState(
  savedState?: PersistedAppState
): RestoredAppState {
  return {
    activeChildId: savedState?.activeChildId || null,
    pendingStreamId: null, // Always cancel/purge interrupted streams on process restart
    draftText: savedState?.draftText || '',
    isRestoredSafely: true,
  };
}

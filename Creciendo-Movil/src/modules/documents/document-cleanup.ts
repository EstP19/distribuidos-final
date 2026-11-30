import { File, Paths } from 'expo-file-system';
import { TemporaryFileRegistry } from './temporary-file-registry';

export type CleanupReason = 'SCOPE_SWITCH' | 'LOGOUT' | 'REVOCATION' | 'STORAGE_PRESSURE' | 'EXPIRED';

export interface CleanupScope { readonly guardianId: string; readonly careSpaceId: string; readonly childId: string }
export interface CleanupFileRecord extends CleanupScope { readonly fileId: string; readonly localPath: string; readonly sizeBytes: number; readonly sha256: string }

export interface CleanupReport {
  readonly reason: CleanupReason;
  readonly filesPurgedCount: number;
  readonly activeTransfersCancelledCount: number;
  readonly failedFileCount: number;
  readonly success: boolean;
}

export interface DocumentCleanupAdapters { readonly removeFile?: (localPath: string) => Promise<void>; readonly cancelTransfers?: (scope: CleanupScope | null) => Promise<number> | number }
const OPAQUE_PATH = /^documents-cache\/[A-Za-z0-9_-]{1,128}\.(?:jpg|jpeg|png|heic|pdf)$/u;
const SHA256 = /^[a-f0-9]{64}$/iu;
const nonEmpty = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0 && value.length <= 256;
const validScope = (scope: CleanupScope | null | undefined): scope is CleanupScope => Boolean(scope && nonEmpty(scope.guardianId) && nonEmpty(scope.careSpaceId) && nonEmpty(scope.childId));

export class DocumentCleanup {
  private readonly tempRegistry: TemporaryFileRegistry;
  private readonly removeFile: NonNullable<DocumentCleanupAdapters['removeFile']>;
  private readonly cancelTransfers?: DocumentCleanupAdapters['cancelTransfers'];
  private readonly trackedFiles = new Map<string, CleanupFileRecord>();

  constructor(tempRegistry?: TemporaryFileRegistry, adapters: DocumentCleanupAdapters = {}) {
    this.tempRegistry = tempRegistry || new TemporaryFileRegistry();
    this.removeFile = adapters.removeFile ?? (async (localPath) => { const file = new File(Paths.cache, localPath); if (file.exists) file.delete(); });
    this.cancelTransfers = adapters.cancelTransfers;
  }

  public registerTempFile(record: CleanupFileRecord): void {
    if (!validScope(record) || !nonEmpty(record.fileId) || !OPAQUE_PATH.test(record.localPath) || !Number.isInteger(record.sizeBytes) || record.sizeBytes <= 0 || !SHA256.test(record.sha256)) throw new Error('INVALID_TEMP_FILE');
    this.trackedFiles.set(this.key(record), Object.freeze({ ...record }));
  }

  public async executeScopeCleanup(
    reason: CleanupReason,
    scope?: CleanupScope,
    cancelTransfersHandler?: (scope: CleanupScope | null) => Promise<number> | number
  ): Promise<CleanupReport> {
    const isLogout = reason === 'LOGOUT';
    if (!isLogout && !validScope(scope)) return { reason, filesPurgedCount: 0, activeTransfersCancelledCount: 0, failedFileCount: 0, success: false };
    const activeScope = isLogout ? (validScope(scope) ? scope : null) : scope!;
    const cancel = cancelTransfersHandler ?? this.cancelTransfers;
    const cancelledCount = cancel ? await cancel(activeScope) : 0;
    const files = [...this.trackedFiles.values()].filter((record) => !activeScope || this.sameScope(record, activeScope));
    let purgedCount = 0;
    let failedFileCount = 0;
    for (const record of files) {
      try { await this.removeFile(record.localPath); purgedCount++; } catch { failedFileCount++; }
      this.trackedFiles.delete(this.key(record));
    }
    if (activeScope) this.tempRegistry.clearScope(activeScope); else this.tempRegistry.clearAll();
    return { reason, filesPurgedCount: purgedCount, activeTransfersCancelledCount: Number.isInteger(cancelledCount) && cancelledCount >= 0 ? cancelledCount : 0, failedFileCount, success: failedFileCount === 0 };
  }

  private key(record: CleanupScope & { readonly fileId: string }): string { return `${record.guardianId}|${record.careSpaceId}|${record.childId}|${record.fileId}`; }
  private sameScope(left: CleanupScope, right: CleanupScope): boolean { return left.guardianId === right.guardianId && left.careSpaceId === right.careSpaceId && left.childId === right.childId; }
}

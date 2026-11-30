export interface TransferScope {
  readonly guardianId: string;
  readonly childId: string;
  readonly careSpaceId: string;
}

export interface PendingTransferRecord {
  readonly id: string;
  readonly guardianId: string;
  readonly childId: string;
  readonly careSpaceId: string;
  readonly checksumSha256: string;
  readonly bytesUploaded: number;
  readonly totalBytes: number;
  readonly ticketExpiresAt: string;
}

export type RecoveryCheckResult =
  | {
      status: 'resumable';
      readonly record: PendingTransferRecord;
      readonly resumeOffsetBytes: number;
    }
  | {
      status: 'duplicate_already_completed';
      readonly documentId: string;
    }
  | {
      status: 'expired_needs_new_ticket';
      readonly checksumSha256: string;
    }
  | {
      status: 'none';
    };

export class TransferRecovery {
  private readonly records = new Map<string, PendingTransferRecord>();
  private readonly completedChecksums = new Map<string, string>();
  private readonly now: () => Date;

  public constructor(now: () => Date = () => new Date()) {
    this.now = now;
  }

  public registerTransfer(record: PendingTransferRecord): void {
    if (!this.isValidRecord(record)) throw new Error('INVALID_TRANSFER_RECORD');
    this.records.set(this.key(record, record.checksumSha256), Object.freeze({ ...record }));
  }

  public markCompleted(scope: TransferScope, checksumSha256: string, documentId: string): void {
    if (!this.isValidScope(scope) || !this.isSha256(checksumSha256) || !this.isNonEmpty(documentId)) throw new Error('INVALID_COMPLETION');
    this.completedChecksums.set(this.key(scope, checksumSha256), documentId);
    this.remove(scope, checksumSha256);
  }

  public checkRecovery(
    scope: TransferScope,
    checksumSha256: string
  ): RecoveryCheckResult {
    if (!this.isValidScope(scope) || !this.isSha256(checksumSha256)) return { status: 'none' };
    const existingDocId = this.completedChecksums.get(this.key(scope, checksumSha256));
    if (existingDocId) {
      return {
        status: 'duplicate_already_completed',
        documentId: existingDocId,
      };
    }

    for (const record of this.records.values()) {
      if (
        record.guardianId === scope.guardianId &&
        record.childId === scope.childId &&
        record.careSpaceId === scope.careSpaceId &&
        record.checksumSha256 === checksumSha256
      ) {
        const isExpired = new Date(record.ticketExpiresAt).getTime() <= this.readNow();
        if (isExpired) {
          return {
            status: 'expired_needs_new_ticket',
            checksumSha256,
          };
        }
        return {
          status: 'resumable',
          record,
          resumeOffsetBytes: record.bytesUploaded,
        };
      }
    }

    return { status: 'none' };
  }

  public cancelTransfer(scope: TransferScope, checksumSha256: string): boolean {
    if (!this.isValidScope(scope) || !this.isSha256(checksumSha256)) return false;
    const key = this.key(scope, checksumSha256);
    const existed = this.records.delete(key);
    this.completedChecksums.delete(key);
    return existed;
  }

  public clearScope(scope: TransferScope): void {
    if (!this.isValidScope(scope)) return;
    for (const [id, rec] of this.records.entries()) {
      if (rec.guardianId === scope.guardianId && rec.childId === scope.childId && rec.careSpaceId === scope.careSpaceId) {
        this.records.delete(id);
      }
    }
    for (const key of this.completedChecksums.keys()) if (key.startsWith(`${scope.guardianId}|${scope.careSpaceId}|${scope.childId}|`)) this.completedChecksums.delete(key);
  }

  private remove(scope: TransferScope, checksumSha256: string): void {
    this.records.delete(this.key(scope, checksumSha256));
  }

  private key(scope: TransferScope, checksumSha256: string): string {
    return `${scope.guardianId}|${scope.careSpaceId}|${scope.childId}|${checksumSha256}`;
  }

  private isValidScope(scope: TransferScope): boolean { return Boolean(scope && this.isNonEmpty(scope.guardianId) && this.isNonEmpty(scope.careSpaceId) && this.isNonEmpty(scope.childId)); }
  private isValidRecord(record: PendingTransferRecord): boolean { return Boolean(this.isValidScope(record) && this.isNonEmpty(record.id) && this.isSha256(record.checksumSha256) && Number.isInteger(record.bytesUploaded) && Number.isInteger(record.totalBytes) && record.bytesUploaded >= 0 && record.totalBytes > 0 && record.bytesUploaded <= record.totalBytes && Number.isFinite(new Date(record.ticketExpiresAt).getTime())); }
  private isNonEmpty(value: unknown): value is string { return typeof value === 'string' && value.trim().length > 0 && value.length <= 256; }
  private isSha256(value: unknown): value is string { return typeof value === 'string' && /^[a-f0-9]{64}$/iu.test(value); }
  private readNow(): number { const value = this.now(); if (!(value instanceof Date) || !Number.isFinite(value.getTime())) throw new Error('INVALID_CLOCK'); return value.getTime(); }
}

import { DOCUMENT_CONTRACT_VERSION } from './document-contracts';

export interface TempFileScope { readonly guardianId: string; readonly careSpaceId: string; readonly childId: string }
export interface TempFileRecord extends TempFileScope {
  readonly fileId: string;
  readonly localPath: string;
  readonly sizeBytes: number;
  readonly sha256?: string;
  readonly createdAt: string;
  readonly expiresAt: string;
  readonly schemaVersion: typeof DOCUMENT_CONTRACT_VERSION;
}
export type TempFileRegistration = Readonly<{ ok: true; record: TempFileRecord }> | Readonly<{ ok: false; code: 'INVALID_INPUT' | 'STORAGE_QUOTA_EXCEEDED' }>;
const SHA256 = /^[a-f0-9]{64}$/u;
const OPAQUE_PATH = /^documents-cache\/[A-Za-z0-9_-]{1,128}\.(?:jpg|jpeg|png|heic|pdf)$/u;

function freeze<T>(value: T): T { if (value && typeof value === 'object' && !Object.isFrozen(value)) Object.freeze(value); return value; }
function nonEmpty(value: unknown): value is string { return typeof value === 'string' && value.trim().length > 0 && value.length <= 256; }
function validScope(scope: unknown): scope is TempFileScope { return typeof scope === 'object' && scope !== null && nonEmpty((scope as TempFileScope).guardianId) && nonEmpty((scope as TempFileScope).careSpaceId) && nonEmpty((scope as TempFileScope).childId); }

export class TemporaryFileRegistry {
  private readonly records = new Map<string, TempFileRecord>();
  private readonly maxQuotaBytes: number;
  private readonly now: () => Date;

  constructor(maxQuotaMb = 50, now: () => Date = () => new Date()) { this.maxQuotaBytes = maxQuotaMb * 1024 * 1024; this.now = now; }

  public registerScopedTempFile(input: Readonly<TempFileScope & { fileId: string; localPath: string; sizeBytes: number; sha256: string; ttlMinutes?: number }>): TempFileRegistration {
    const ttl = input.ttlMinutes ?? 60;
    if (!validScope(input) || !nonEmpty(input.fileId) || !OPAQUE_PATH.test(input.localPath) || !Number.isInteger(input.sizeBytes) || input.sizeBytes <= 0 || !SHA256.test(input.sha256) || !Number.isFinite(ttl) || ttl <= 0 || ttl > 24 * 60 || this.getTotalSizeBytes() + input.sizeBytes > this.maxQuotaBytes) return freeze({ ok: false as const, code: this.getTotalSizeBytes() + (input.sizeBytes || 0) > this.maxQuotaBytes ? 'STORAGE_QUOTA_EXCEEDED' as const : 'INVALID_INPUT' as const });
    const created = this.readNow();
    if (!created) return freeze({ ok: false as const, code: 'INVALID_INPUT' as const });
    const record: TempFileRecord = freeze({ ...input, createdAt: created.toISOString(), expiresAt: new Date(created.getTime() + ttl * 60_000).toISOString(), schemaVersion: DOCUMENT_CONTRACT_VERSION });
    this.records.set(input.fileId, record);
    return freeze({ ok: true as const, record });
  }

  /** @deprecated Use registerScopedTempFile; kept for old cleanup tests during migration. */
  public registerTempFile(record: Omit<TempFileRecord, 'createdAt' | 'expiresAt' | 'schemaVersion' | 'guardianId' | 'sha256'> & { ttlMinutes?: number; guardianId?: string; sha256?: string }): { success: boolean; record?: TempFileRecord; error?: string } {
    if (record.guardianId || record.sha256 || !nonEmpty(record.fileId) || !nonEmpty(record.childId) || !nonEmpty(record.careSpaceId) || !nonEmpty(record.localPath) || !Number.isInteger(record.sizeBytes) || record.sizeBytes <= 0 || this.getTotalSizeBytes() + record.sizeBytes > this.maxQuotaBytes) return { success: false, error: 'INVALID_INPUT' };
    const created = this.readNow();
    if (!created) return { success: false, error: 'INVALID_INPUT' };
    const ttl = record.ttlMinutes ?? 60;
    const legacyRecord: TempFileRecord = freeze({ ...record, guardianId: '__legacy_unscoped__', createdAt: created.toISOString(), expiresAt: new Date(created.getTime() + ttl * 60_000).toISOString(), schemaVersion: DOCUMENT_CONTRACT_VERSION });
    this.records.set(record.fileId, legacyRecord);
    return { success: true, record: legacyRecord };
  }

  public getTempFile(fileId: string, activeScope: TempFileScope): TempFileRecord | null;
  /** @deprecated Child-only reads are retained solely for migration and must not be used for protected data. */
  public getTempFile(fileId: string, activeChildId: string): TempFileRecord | null;
  public getTempFile(fileId: string, activeScope: TempFileScope | string): TempFileRecord | null {
    const record = this.records.get(fileId);
    if (!record || !nonEmpty(fileId)) return null;
    const sameScope = typeof activeScope === 'string' ? record.childId === activeScope && record.guardianId === '__legacy_unscoped__' : record.guardianId === activeScope.guardianId && record.careSpaceId === activeScope.careSpaceId && record.childId === activeScope.childId;
    if (!sameScope || !this.isLive(record)) { if (!this.isLive(record)) this.records.delete(fileId); return null; }
    return record;
  }

  public clearScope(scope: TempFileScope): number { let count = 0; for (const [id, record] of this.records) if (record.guardianId === scope.guardianId && record.careSpaceId === scope.careSpaceId && record.childId === scope.childId) { this.records.delete(id); count++; } return count; }
  /** @deprecated Use clearScope with the complete scope. */
  public clearChildTempFiles(childId: string): number { let count = 0; for (const [id, record] of this.records) if (record.childId === childId) { this.records.delete(id); count++; } return count; }
  public clearAll(): void { this.records.clear(); }
  public getTotalSizeBytes(): number { let total = 0; for (const record of this.records.values()) if (this.isLive(record)) total += record.sizeBytes; return total; }
  private readNow(): Date | null { try { const value = this.now(); return value instanceof Date && Number.isFinite(value.getTime()) ? new Date(value.getTime()) : null; } catch { return null; } }
  private isLive(record: TempFileRecord): boolean { const now = this.readNow(); return Boolean(now && Number.isFinite(Date.parse(record.expiresAt)) && Date.parse(record.expiresAt) > now.getTime()); }
}

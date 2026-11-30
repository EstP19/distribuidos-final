export type PermissionKind = 'CAMERA' | 'PHOTO_LIBRARY' | 'DOCUMENT_PICKER';
export type PermissionStatus = 'UNDETERMINED' | 'GRANTED' | 'LIMITED' | 'DENIED' | 'BLOCKED' | 'REVOKED' | 'ERROR';
export type PermissionErrorCode = 'PROVIDER_UNAVAILABLE' | 'INVALID_PROVIDER_RESULT';

export interface PermissionState {
  readonly kind: PermissionKind;
  readonly status: PermissionStatus;
  readonly canAskAgain: boolean;
  readonly educationalPromptNeeded: boolean;
  readonly errorCode?: PermissionErrorCode;
}

export interface PermissionAdapter {
  checkPermission: (kind: PermissionKind) => Promise<PermissionState>;
  requestPermission: (kind: PermissionKind) => Promise<PermissionState>;
  openSettings?: (kind: PermissionKind) => Promise<boolean>;
}

export type OpenSettingsResult = Readonly<{ ok: true }> | Readonly<{ ok: false; code: 'PROVIDER_UNAVAILABLE' }>;
const KINDS: readonly PermissionKind[] = ['CAMERA', 'PHOTO_LIBRARY', 'DOCUMENT_PICKER'];
const STATUSES: readonly PermissionStatus[] = ['UNDETERMINED', 'GRANTED', 'LIMITED', 'DENIED', 'BLOCKED', 'REVOKED', 'ERROR'];

function freeze<T>(value: T): T {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) Object.freeze(value);
  return value;
}

function normalize(kind: PermissionKind, value: unknown): PermissionState {
  if (typeof value !== 'object' || value === null) return { kind, status: 'ERROR', canAskAgain: false, educationalPromptNeeded: true, errorCode: 'INVALID_PROVIDER_RESULT' };
  const candidate = value as Partial<PermissionState>;
  if (candidate.kind !== kind || !STATUSES.includes(candidate.status as PermissionStatus) || typeof candidate.canAskAgain !== 'boolean' || typeof candidate.educationalPromptNeeded !== 'boolean') return { kind, status: 'ERROR', canAskAgain: false, educationalPromptNeeded: true, errorCode: 'INVALID_PROVIDER_RESULT' };
  return { kind, status: candidate.status as PermissionStatus, canAskAgain: candidate.canAskAgain, educationalPromptNeeded: candidate.educationalPromptNeeded, ...(candidate.errorCode ? { errorCode: candidate.errorCode } : {}) };
}

export class PermissionService {
  private readonly adapter: PermissionAdapter;
  private readonly inFlight = new Map<PermissionKind, Promise<PermissionState>>();

  constructor(adapter?: PermissionAdapter) {
    this.adapter = adapter ?? {
      checkPermission: async (kind) => ({ kind, status: 'UNDETERMINED', canAskAgain: true, educationalPromptNeeded: true }),
      requestPermission: async (kind) => ({ kind, status: 'UNDETERMINED', canAskAgain: true, educationalPromptNeeded: true }),
    };
  }

  public async getStatus(kind: PermissionKind): Promise<PermissionState> {
    if (!KINDS.includes(kind)) return freeze({ kind, status: 'ERROR', canAskAgain: false, educationalPromptNeeded: true, errorCode: 'INVALID_PROVIDER_RESULT' });
    try { return freeze(normalize(kind, await this.adapter.checkPermission(kind))); }
    catch { return freeze({ kind, status: 'ERROR', canAskAgain: false, educationalPromptNeeded: true, errorCode: 'PROVIDER_UNAVAILABLE' }); }
  }

  public async requestAccess(kind: PermissionKind): Promise<PermissionState> {
    const current = await this.getStatus(kind);
    if (current.status === 'GRANTED' || current.status === 'LIMITED' || current.status === 'BLOCKED' || (current.status === 'DENIED' && !current.canAskAgain) || current.status === 'ERROR') return current;
    const existing = this.inFlight.get(kind);
    if (existing) return existing;
    const request = (async () => {
      try { return freeze(normalize(kind, await this.adapter.requestPermission(kind))); }
      catch { return freeze({ kind, status: 'ERROR' as const, canAskAgain: false, educationalPromptNeeded: true, errorCode: 'PROVIDER_UNAVAILABLE' as const }); }
      finally { this.inFlight.delete(kind); }
    })();
    this.inFlight.set(kind, request);
    return request;
  }

  public async openSettings(kind: PermissionKind): Promise<OpenSettingsResult> {
    if (!this.adapter.openSettings) return Object.freeze({ ok: false as const, code: 'PROVIDER_UNAVAILABLE' as const });
    try { return Object.freeze((await this.adapter.openSettings(kind)) ? { ok: true as const } : { ok: false as const, code: 'PROVIDER_UNAVAILABLE' as const }); }
    catch { return Object.freeze({ ok: false as const, code: 'PROVIDER_UNAVAILABLE' as const }); }
  }
}

import { CreciendoApiError } from '../platform/api-errors';
import { CreciendoHttpClient, type HttpRequestOptions } from '../platform/http-client';
import { getSupabaseClient } from '../platform/supabase-client';
import { ActiveChildScope } from './active-child-state';

const CHILD_CONTEXT_PATH = '/creciendo/v1/child-context';
const CHANNEL_VERSION = 'creciendo.channel.v1';
const EVENT_VERSION = 'creciendo.channel-event.v1';
const REQUEST_TIMEOUT_MS = 15_000;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
const CONTROL_OR_FORMAT_PATTERN = /[\u0000-\u001f\u007f\p{Cf}\p{Cs}]/u;

export type ChildContextErrorCode =
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'EXPIRED'
  | 'REVOKED'
  | 'CONFLICT'
  | 'INVALID_REQUEST'
  | 'INVALID_RESPONSE'
  | 'SERVICE_UNAVAILABLE'
  | 'NETWORK_ERROR'
  | 'CANCELLED'
  | 'STALE';

export type AcquireChildContextResult =
  | Readonly<{
      status: 'success';
      contextToken: string;
      expiresAt: string;
      scope: Readonly<ActiveChildScope>;
    }>
  | Readonly<{
      status: 'error';
      code: ChildContextErrorCode;
      message: string;
    }>;

export interface AcquireChildContextRequest {
  guardianId: string;
  careSpaceId: string;
  childId: string;
  signal?: AbortSignal;
  mockTransport?: (req: AcquireChildContextRequest) => Promise<AcquireChildContextResult>;
}

export interface ChildContextHttpTransport {
  post<T>(path: string, body: unknown, options?: HttpRequestOptions): Promise<T>;
}

export interface CreciendoChildContextClientOptions {
  httpClient?: ChildContextHttpTransport;
  nonceFactory?: () => string;
  now?: () => Date;
}

type ChildContextResponse = {
  version: unknown;
  requestId: unknown;
  childContextToken: unknown;
  expiresAt: unknown;
  scopeVersion: unknown;
  child: unknown;
  capabilities: unknown;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasExactKeys(value: Record<string, unknown>, keys: readonly string[]): boolean {
  const actual = Object.keys(value).sort();
  return actual.length === keys.length && actual.every((key, index) => key === [...keys].sort()[index]);
}

function isNonEmptyText(value: unknown, maxLength = 512): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= maxLength;
}

function isSafeOpaqueText(value: unknown, maxLength = 4096): value is string {
  return isNonEmptyText(value, maxLength) && !CONTROL_OR_FORMAT_PATTERN.test(value);
}

function isSafeDisplayName(value: unknown): value is string {
  return isNonEmptyText(value, 160) && !CONTROL_OR_FORMAT_PATTERN.test(value);
}

function isUuid(value: unknown): value is string {
  return typeof value === 'string' && UUID_PATTERN.test(value);
}

function safeError(code: ChildContextErrorCode, message: string): AcquireChildContextResult {
  return Object.freeze({ status: 'error' as const, code, message });
}

function createNonce(): string {
  const cryptoApi = globalThis.crypto;
  if (typeof cryptoApi?.randomUUID === 'function') return cryptoApi.randomUUID();
  if (typeof cryptoApi?.getRandomValues === 'function') {
    const bytes = cryptoApi.getRandomValues(new Uint8Array(16));
    return `nonce-${Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')}`;
  }
  return `nonce-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`;
}

function safeFailureForTransport(error: unknown): AcquireChildContextResult {
  if (error instanceof CreciendoApiError) {
    if (error.httpStatus === 401 || error.code === 'UNAUTHORIZED') return safeError('UNAUTHORIZED', 'Guardian session required.');
    if (error.httpStatus === 404 || error.code === 'NOT_FOUND') return safeError('NOT_FOUND', 'Child context is not available.');
    if (error.httpStatus === 409 || error.code === 'CHILD_SCOPE_MISMATCH') return safeError('CONFLICT', 'The child context request could not be completed.');
    if (error.httpStatus === 400 || error.httpStatus === 422) return safeError('INVALID_REQUEST', 'The child context request is invalid.');
    if (error.httpStatus >= 500) return safeError('SERVICE_UNAVAILABLE', 'The child context service is unavailable.');
    if (error.code === 'NETWORK_ERROR') return safeError('NETWORK_ERROR', 'The child context service could not be reached.');
  }

  if (isRecord(error)) {
    const status = typeof error.httpStatus === 'number' ? error.httpStatus : 0;
    if (status === 401) return safeError('UNAUTHORIZED', 'Guardian session required.');
    if (status === 404) return safeError('NOT_FOUND', 'Child context is not available.');
    if (status === 409) return safeError('CONFLICT', 'The child context request could not be completed.');
    if (status === 400 || status === 422) return safeError('INVALID_REQUEST', 'The child context request is invalid.');
    if (status >= 500) return safeError('SERVICE_UNAVAILABLE', 'The child context service is unavailable.');
  }

  return safeError('NETWORK_ERROR', 'The child context service could not be reached.');
}

const SAFE_ERROR_MESSAGES: Record<ChildContextErrorCode, string> = {
  UNAUTHORIZED: 'Guardian session required.',
  FORBIDDEN: 'The requested child context is not available.',
  NOT_FOUND: 'Child context is not available.',
  EXPIRED: 'Token context expired.',
  REVOKED: 'The child context is no longer available.',
  CONFLICT: 'The child context request could not be completed.',
  INVALID_REQUEST: 'The child context request is invalid.',
  INVALID_RESPONSE: 'The child context service returned an invalid response.',
  SERVICE_UNAVAILABLE: 'The child context service is unavailable.',
  NETWORK_ERROR: 'The child context service could not be reached.',
  CANCELLED: 'The child context request was cancelled.',
  STALE: 'The child context request is no longer current.',
};

function validateResponse(
  raw: unknown,
  childId: string,
  now: Date,
): { contextToken: string; expiresAt: string; childFirstName: string } | null {
  if (!isRecord(raw) || !hasExactKeys(raw, ['version', 'requestId', 'childContextToken', 'expiresAt', 'scopeVersion', 'child', 'capabilities'])) return null;
  const response = raw as ChildContextResponse;
  if (response.version !== CHANNEL_VERSION || !isSafeOpaqueText(response.requestId, 256)) return null;
  if (!isSafeOpaqueText(response.childContextToken, 4096)) return null;
  if (response.scopeVersion !== 'authorized-child-scope.v1') return null;
  if (typeof response.expiresAt !== 'string') return null;
  const expiry = new Date(response.expiresAt);
  if (Number.isNaN(expiry.getTime()) || expiry.toISOString() !== response.expiresAt || expiry.getTime() <= now.getTime()) return null;

  if (!isRecord(response.child) || !hasExactKeys(response.child, ['reference', 'displayName'])) return null;
  if (!isUuid(response.child.reference) || response.child.reference !== childId || !isSafeDisplayName(response.child.displayName)) return null;

  if (!isRecord(response.capabilities) || !hasExactKeys(response.capabilities, ['channelVersion', 'eventVersion', 'widgetVersions', 'ndjson'])) return null;
  if (
    response.capabilities.channelVersion !== CHANNEL_VERSION ||
    response.capabilities.eventVersion !== EVENT_VERSION ||
    response.capabilities.ndjson !== true ||
    !Array.isArray(response.capabilities.widgetVersions) ||
    !response.capabilities.widgetVersions.every((version) => isNonEmptyText(version, 128))
  ) return null;

  return {
    contextToken: response.childContextToken.trim(),
    expiresAt: response.expiresAt,
    childFirstName: response.child.displayName.trim().normalize('NFKC'),
  };
}

function normalizeInjectedResult(
  raw: unknown,
  request: AcquireChildContextRequest,
  now: Date,
): AcquireChildContextResult {
  if (!isRecord(raw) || typeof raw.status !== 'string') return safeError('INVALID_RESPONSE', SAFE_ERROR_MESSAGES.INVALID_RESPONSE);
  if (raw.status === 'error') {
    const code = raw.code;
    if (typeof code !== 'string' || !(code in SAFE_ERROR_MESSAGES)) return safeError('INVALID_RESPONSE', SAFE_ERROR_MESSAGES.INVALID_RESPONSE);
    return safeError(code as ChildContextErrorCode, SAFE_ERROR_MESSAGES[code as ChildContextErrorCode]);
  }
  if (raw.status !== 'success' || !hasExactKeys(raw, ['status', 'contextToken', 'expiresAt', 'scope'])) {
    return safeError('INVALID_RESPONSE', SAFE_ERROR_MESSAGES.INVALID_RESPONSE);
  }
  if (!isSafeOpaqueText(raw.contextToken) || typeof raw.expiresAt !== 'string') return safeError('INVALID_RESPONSE', SAFE_ERROR_MESSAGES.INVALID_RESPONSE);
  const expiry = new Date(raw.expiresAt);
  if (Number.isNaN(expiry.getTime()) || expiry.toISOString() !== raw.expiresAt || expiry.getTime() <= now.getTime()) {
    return safeError('INVALID_RESPONSE', SAFE_ERROR_MESSAGES.INVALID_RESPONSE);
  }
  if (!isRecord(raw.scope) || !hasExactKeys(raw.scope, ['guardianId', 'careSpaceId', 'childId', 'childFirstName', 'contextToken', 'updatedAt'])) {
    return safeError('INVALID_RESPONSE', SAFE_ERROR_MESSAGES.INVALID_RESPONSE);
  }
  if (
    raw.scope.guardianId !== request.guardianId ||
    raw.scope.careSpaceId !== request.careSpaceId ||
    raw.scope.childId !== request.childId ||
    raw.scope.contextToken !== raw.contextToken ||
    !isSafeDisplayName(raw.scope.childFirstName) ||
    !isSafeOpaqueText(raw.scope.updatedAt, 64)
  ) return safeError('INVALID_RESPONSE', SAFE_ERROR_MESSAGES.INVALID_RESPONSE);
  const updatedAt = new Date(raw.scope.updatedAt);
  if (Number.isNaN(updatedAt.getTime()) || updatedAt.toISOString() !== raw.scope.updatedAt) {
    return safeError('INVALID_RESPONSE', SAFE_ERROR_MESSAGES.INVALID_RESPONSE);
  }
  const scope = Object.freeze({
    guardianId: request.guardianId,
    careSpaceId: request.careSpaceId,
    childId: request.childId,
    childFirstName: raw.scope.childFirstName.trim().normalize('NFKC'),
    contextToken: raw.contextToken.trim(),
    updatedAt: raw.scope.updatedAt,
  });
  return Object.freeze({ status: 'success' as const, contextToken: raw.contextToken.trim(), expiresAt: raw.expiresAt, scope });
}

export class CreciendoChildContextClient {
  private readonly httpClient: ChildContextHttpTransport;
  private readonly nonceFactory: () => string;
  private readonly now: () => Date;
  private requestGeneration = 0;
  private pendingController: AbortController | null = null;
  private readonly cancelledGenerations = new Set<number>();

  public constructor(options: CreciendoChildContextClientOptions = {}) {
    this.httpClient = options.httpClient || new CreciendoHttpClient(getSupabaseClient().getAgentUrl());
    this.nonceFactory = options.nonceFactory || createNonce;
    this.now = options.now || (() => new Date());
  }

  public async acquireChildContext(request: AcquireChildContextRequest): Promise<AcquireChildContextResult> {
    if (!isNonEmptyText(request.guardianId, 256)) return safeError('UNAUTHORIZED', 'Guardian session required.');
    if (!isNonEmptyText(request.careSpaceId, 256) || !request.childId) return safeError('FORBIDDEN', 'Care space and child identity are required.');
    if (!isUuid(request.childId)) return safeError('INVALID_REQUEST', 'Child identity is invalid.');
    if (request.signal?.aborted) return safeError('CANCELLED', 'The child context request was cancelled.');

    const session = getSupabaseClient().getSession();
    if (!session?.accessToken || !isNonEmptyText(session.accessToken, 8192)) return safeError('UNAUTHORIZED', 'Guardian session required.');
    if (session.guardianId !== request.guardianId) return safeError('FORBIDDEN', 'Guardian scope mismatch.');

    this.pendingController?.abort();
    const controller = new AbortController();
    const generation = ++this.requestGeneration;
    this.pendingController = controller;
    const detachAbortListener = this.connectAbortSignal(request.signal, controller);

    try {
      const raw = request.mockTransport
        ? await request.mockTransport({ ...request, signal: controller.signal })
        : await this.httpClient.post<unknown>(
            CHILD_CONTEXT_PATH,
            {
              version: CHANNEL_VERSION,
              childId: request.childId,
              nonce: this.nonceFactory(),
              capabilities: {
                channelVersions: [CHANNEL_VERSION],
                eventVersions: [EVENT_VERSION],
                widgetVersions: [],
                ndjson: true,
              },
            },
            { token: session.accessToken, signal: controller.signal, timeoutMs: REQUEST_TIMEOUT_MS },
          );

      if (generation !== this.requestGeneration) return safeError('STALE', 'The child context request is no longer current.');
      if (controller.signal.aborted) return safeError('CANCELLED', 'The child context request was cancelled.');

      const now = this.now();
      if (request.mockTransport) return normalizeInjectedResult(raw, request, now);
      const validated = Number.isFinite(now.getTime()) ? validateResponse(raw, request.childId, now) : null;
      if (!validated) return safeError('INVALID_RESPONSE', 'The child context service returned an invalid response.');

      const updatedAt = now.toISOString();
      const scope = Object.freeze({
        guardianId: request.guardianId,
        careSpaceId: request.careSpaceId,
        childId: request.childId,
        childFirstName: validated.childFirstName,
        contextToken: validated.contextToken,
        updatedAt,
      });
      return Object.freeze({
        status: 'success' as const,
        contextToken: validated.contextToken,
        expiresAt: validated.expiresAt,
        scope,
      });
    } catch (error) {
      if (this.cancelledGenerations.has(generation) || (generation === this.requestGeneration && controller.signal.aborted)) {
        return safeError('CANCELLED', 'The child context request was cancelled.');
      }
      if (generation !== this.requestGeneration) return safeError('STALE', 'The child context request is no longer current.');
      if (request.signal?.aborted) return safeError('CANCELLED', 'The child context request was cancelled.');
      return safeFailureForTransport(error);
    } finally {
      detachAbortListener();
      this.cancelledGenerations.delete(generation);
      if (generation === this.requestGeneration) this.pendingController = null;
    }
  }

  public cancelPending(): void {
    if (this.pendingController) this.cancelledGenerations.add(this.requestGeneration);
    this.pendingController?.abort();
    this.pendingController = null;
    this.requestGeneration += 1;
  }

  public cleanup(): void {
    this.cancelPending();
  }

  public hasPendingRequest(): boolean {
    return this.pendingController !== null;
  }

  private connectAbortSignal(signal: AbortSignal | undefined, controller: AbortController): () => void {
    if (!signal) return () => undefined;
    const abort = () => controller.abort();
    signal.addEventListener('abort', abort, { once: true });
    if (signal.aborted) controller.abort();
    return () => signal.removeEventListener('abort', abort);
  }
}

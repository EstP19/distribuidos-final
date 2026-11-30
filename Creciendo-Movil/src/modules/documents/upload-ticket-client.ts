import { Platform } from 'react-native';
import { getSupabaseClient } from '../platform/supabase-client';
import { CreciendoApiError } from '../platform/api-errors';
import { CreciendoHttpClient, HttpRequestOptions } from '../platform/http-client';
import { UploadType, type UploadOptions, type UploadResult } from 'expo-file-system';
import { parseUploadTicket, UploadTicket, UploadTicketRequest } from './document-contracts';

export interface UploadTicketScope { readonly guardianId: string; readonly careSpaceId: string; readonly childId: string; readonly contextToken?: string }
export interface UploadTicketTransport { post<T>(path: string, body: unknown, options?: HttpRequestOptions): Promise<T> }
export interface UploadTicketClientOptions {
  readonly transport?: UploadTicketTransport;
  readonly getSession?: () => Readonly<{ accessToken: string; guardianId: string }> | null;
  readonly fetcher?: (input: string, init?: RequestInit) => Promise<Response>;
  readonly now?: () => Date;
}
export type UploadTicketResult = Readonly<{ ok: true; status: 'issued'; ticket: UploadTicket }> | Readonly<{ ok: false; code: 'NOT_AUTHORIZED' | 'INVALID_INPUT' | 'INVALID_RESPONSE' | 'NETWORK_ERROR' | 'SERVICE_UNAVAILABLE' | 'IDEMPOTENCY_CONFLICT' }>;
export interface UploadProgress { readonly bytesUploaded: number; readonly totalBytes: number; readonly percentage: number }
export interface NativeDocumentFile { upload(url: string, options?: UploadOptions): Promise<UploadResult> }
export type UploadExecutionResult = Readonly<{ ok: true; documentId: string }> | Readonly<{ ok: false; code: 'CANCELLED' | 'UPLOAD_FAILED' | 'EXPIRED_TICKET' | 'INVALID_INPUT' | 'NOT_AUTHORIZED' }>;

export function createDocumentUploadHeaders(ticket: UploadTicket, accessToken: string, contextToken: string, sizeBytes: number, includeContentLength = true): Record<string, string> {
  const headers: Record<string, string> = {
    ...ticket.requiredHeaders,
    Authorization: `Bearer ${accessToken}`,
    'X-Child-Context': contextToken,
  };
  if (includeContentLength) headers['Content-Length'] = String(sizeBytes);
  return headers;
}

function validScope(scope: UploadTicketScope): boolean { return Boolean(scope && scope.guardianId?.trim() && scope.careSpaceId?.trim() && scope.childId?.trim()); }
function mapError(error: unknown): UploadTicketResult {
  if (error instanceof CreciendoApiError) {
    if (error.code === 'UNAUTHORIZED' || error.code === 'FORBIDDEN' || error.code === 'CHILD_SCOPE_MISMATCH' || error.code === 'CARE_SPACE_REVOKED') return { ok: false, code: 'NOT_AUTHORIZED' };
    if (error.code === 'RATE_LIMITED') return { ok: false, code: 'SERVICE_UNAVAILABLE' };
    if (error.code === 'NETWORK_ERROR') return { ok: false, code: 'NETWORK_ERROR' };
    if (error.code === 'VALIDATION_FAILED') return { ok: false, code: 'INVALID_INPUT' };
  }
  return { ok: false, code: 'NETWORK_ERROR' };
}

export class UploadTicketClient {
  private readonly transport: UploadTicketTransport;
  private readonly getSession: NonNullable<UploadTicketClientOptions['getSession']>;
  private readonly fetcher: NonNullable<UploadTicketClientOptions['fetcher']>;
  private readonly now: () => Date;

  constructor(options: UploadTicketClientOptions = {}) {
    this.transport = options.transport ?? new CreciendoHttpClient();
    this.getSession = options.getSession ?? (() => { const session = getSupabaseClient().getSession(); return session ? { accessToken: session.accessToken, guardianId: session.guardianId } : null; });
    this.fetcher = options.fetcher ?? ((input, init) => fetch(input, init));
    this.now = options.now ?? (() => new Date());
  }

  public async requestUploadTicket(input: Readonly<{ scope: UploadTicketScope; request: UploadTicketRequest; signal?: AbortSignal }>): Promise<UploadTicketResult> {
    const session = this.getSession();
    if (!validScope(input.scope) || !session?.accessToken || session.guardianId !== input.scope.guardianId || !input.request?.idempotencyKey) return { ok: false, code: 'NOT_AUTHORIZED' };
    try {
      const raw = await this.transport.post<unknown>('/creciendo/v1/documents/upload-ticket', input.request, { token: session.accessToken, signal: input.signal, idempotencyKey: input.request.idempotencyKey, headers: input.scope.contextToken ? { 'X-Child-Context': input.scope.contextToken } : {} });
      if (!raw || typeof raw !== 'object' || (raw as Record<string, unknown>).ok !== true || (raw as Record<string, unknown>).status !== 'issued') return { ok: false, code: 'INVALID_RESPONSE' };
      const parsed = parseUploadTicket((raw as Record<string, unknown>).ticket);
      return parsed.ok ? { ok: true, status: 'issued', ticket: parsed.value } : { ok: false, code: 'INVALID_RESPONSE' };
    } catch (error) { return mapError(error); }
  }

  public async executeUpload(input: Readonly<{ ticket: UploadTicket; scope: UploadTicketScope; body: BodyInit; sizeBytes: number; mimeType: string; sha256: string; onProgress?: (progress: UploadProgress) => void; signal?: AbortSignal }>): Promise<UploadExecutionResult> {
    if (input.signal?.aborted) return { ok: false, code: 'CANCELLED' };
    const session = this.getSession();
    if (!validScope(input.scope) || !input.scope.contextToken?.trim() || !session?.accessToken || session.guardianId !== input.scope.guardianId) return { ok: false, code: 'NOT_AUTHORIZED' };
    const parsed = parseUploadTicket(input.ticket);
    if (!parsed.ok || input.sizeBytes !== parsed.value.sizeBytes || input.mimeType.toLowerCase() !== parsed.value.mimeType.toLowerCase() || input.sha256 !== parsed.value.sha256) return { ok: false, code: 'INVALID_INPUT' };
    let now: Date;
    try { now = this.now(); } catch { return { ok: false, code: 'INVALID_INPUT' }; }
    if (!(now instanceof Date) || !Number.isFinite(now.getTime()) || Date.parse(parsed.value.expiresAt) <= now.getTime()) return { ok: false, code: 'EXPIRED_TICKET' };
    input.onProgress?.({ bytesUploaded: 0, totalBytes: input.sizeBytes, percentage: 0 });
    try {
      const response = await this.fetcher(parsed.value.uploadUrl, {
        method: 'PUT',
        credentials: 'omit',
        headers: createDocumentUploadHeaders(parsed.value, session.accessToken, input.scope.contextToken, input.sizeBytes, Platform.OS !== 'web'),
        body: input.body,
        signal: input.signal,
      });
      if (!response.ok) {
        return { ok: false, code: 'UPLOAD_FAILED' };
      }
      if (input.signal?.aborted) return { ok: false, code: 'CANCELLED' };
      input.onProgress?.({ bytesUploaded: input.sizeBytes, totalBytes: input.sizeBytes, percentage: 100 });
      return { ok: true, documentId: parsed.value.documentId };
    } catch (error) { return input.signal?.aborted || (error instanceof Error && error.name === 'AbortError') ? { ok: false, code: 'CANCELLED' } : { ok: false, code: 'UPLOAD_FAILED' }; }
  }

  public async executeFileUpload(input: Readonly<{ file: NativeDocumentFile; ticket: UploadTicket; scope: UploadTicketScope; sizeBytes: number; mimeType: string; sha256: string; onProgress?: (progress: UploadProgress) => void; signal?: AbortSignal }>): Promise<UploadExecutionResult> {
    if (input.signal?.aborted) return { ok: false, code: 'CANCELLED' };
    const session = this.getSession();
    if (!validScope(input.scope) || !input.scope.contextToken?.trim() || !session?.accessToken || session.guardianId !== input.scope.guardianId) return { ok: false, code: 'NOT_AUTHORIZED' };
    const parsed = parseUploadTicket(input.ticket);
    if (!parsed.ok || input.sizeBytes !== parsed.value.sizeBytes || input.mimeType.toLowerCase() !== parsed.value.mimeType.toLowerCase() || input.sha256 !== parsed.value.sha256) return { ok: false, code: 'INVALID_INPUT' };
    let now: Date;
    try { now = this.now(); } catch { return { ok: false, code: 'INVALID_INPUT' }; }
    if (!(now instanceof Date) || !Number.isFinite(now.getTime()) || Date.parse(parsed.value.expiresAt) <= now.getTime()) return { ok: false, code: 'EXPIRED_TICKET' };
    input.onProgress?.({ bytesUploaded: 0, totalBytes: input.sizeBytes, percentage: 0 });
    try {
      const response = await input.file.upload(parsed.value.uploadUrl, {
        httpMethod: 'PUT',
        uploadType: UploadType.BINARY_CONTENT,
        headers: createDocumentUploadHeaders(parsed.value, session.accessToken, input.scope.contextToken, input.sizeBytes, false),
        mimeType: parsed.value.mimeType,
        sessionType: 'foreground',
        signal: input.signal,
        onProgress: ({ bytesSent, totalBytes }) => input.onProgress?.({ bytesUploaded: bytesSent, totalBytes: totalBytes > 0 ? totalBytes : input.sizeBytes, percentage: totalBytes > 0 ? (bytesSent / totalBytes) * 100 : 0 }),
      });
      if (input.signal?.aborted) return { ok: false, code: 'CANCELLED' };
      if (response.status < 200 || response.status >= 300) {
        return { ok: false, code: 'UPLOAD_FAILED' };
      }
      input.onProgress?.({ bytesUploaded: input.sizeBytes, totalBytes: input.sizeBytes, percentage: 100 });
      return { ok: true, documentId: parsed.value.documentId };
    } catch (error) { return input.signal?.aborted || (error instanceof Error && error.name === 'AbortError') ? { ok: false, code: 'CANCELLED' } : { ok: false, code: 'UPLOAD_FAILED' }; }
  }
}

import { CreciendoApiError } from '../platform/api-errors';
import { CreciendoHttpClient, HttpRequestOptions } from '../platform/http-client';
import { getSupabaseClient } from '../platform/supabase-client';
import { CanonicalDocumentPurpose, DownloadTicket, parseDownloadTicket } from './document-contracts';

export interface SignedDownloadScope { readonly guardianId: string; readonly careSpaceId: string; readonly childId: string; readonly contextToken?: string }
export interface SignedDownloadTransport { post<T>(path: string, body: unknown, options?: HttpRequestOptions): Promise<T> }
export interface SignedDownloadClientOptions { readonly transport?: SignedDownloadTransport; readonly getSession?: () => Readonly<{ accessToken: string; guardianId: string }> | null; readonly fetcher?: (input: string, init?: RequestInit) => Promise<Response>; readonly now?: () => Date }
export type DownloadTicketResult = Readonly<{ ok: true; status: 'issued'; ticket: DownloadTicket }> | Readonly<{ ok: false; code: 'NOT_AUTHORIZED' | 'INVALID_INPUT' | 'INVALID_RESPONSE' | 'NETWORK_ERROR' | 'SERVICE_UNAVAILABLE' }>;
export type DownloadExecutionResult = Readonly<{ ok: true; localPath: string }> | Readonly<{ ok: false; code: 'CANCELLED' | 'DOWNLOAD_FAILED' | 'EXPIRED_URL' | 'INVALID_INPUT' | 'URL_REUSED' }>;
export interface DownloadWriteAdapter { (destinationLocalPath: string, bytes: Uint8Array): Promise<void> }

export function normalizeDevelopmentStorageUrl(signedUrl: string, configuredSupabaseUrl: string): string {
  try {
    const signed = new URL(signedUrl);
    const configured = new URL(configuredSupabaseUrl);
    if (signed.protocol === 'http:' && configured.protocol === 'http:' && signed.hostname === '127.0.0.1' && signed.port === configured.port && configured.hostname !== '127.0.0.1') {
      signed.hostname = configured.hostname;
    }
    return signed.toString();
  } catch {
    return signedUrl;
  }
}

function mapError(error: unknown): DownloadTicketResult {
  if (error instanceof CreciendoApiError) {
    if (error.code === 'UNAUTHORIZED' || error.code === 'FORBIDDEN' || error.code === 'CHILD_SCOPE_MISMATCH' || error.code === 'CARE_SPACE_REVOKED') return { ok: false, code: 'NOT_AUTHORIZED' };
    if (error.code === 'VALIDATION_FAILED') return { ok: false, code: 'INVALID_INPUT' };
    if (error.code === 'RATE_LIMITED' || error.code === 'INTERNAL_SERVER_ERROR') return { ok: false, code: 'SERVICE_UNAVAILABLE' };
  }
  return { ok: false, code: 'NETWORK_ERROR' };
}

export class SignedDownloadClient {
  private readonly transport: SignedDownloadTransport;
  private readonly getSession: NonNullable<SignedDownloadClientOptions['getSession']>;
  private readonly fetcher: NonNullable<SignedDownloadClientOptions['fetcher']>;
  private readonly now: () => Date;
  private readonly consumedTickets = new Set<string>();

  constructor(options: SignedDownloadClientOptions = {}) {
    this.transport = options.transport ?? new CreciendoHttpClient();
    this.getSession = options.getSession ?? (() => { const session = getSupabaseClient().getSession(); return session ? { accessToken: session.accessToken, guardianId: session.guardianId } : null; });
    this.fetcher = options.fetcher ?? ((input, init) => fetch(input, init));
    this.now = options.now ?? (() => new Date());
  }

  public async requestDownloadTicket(input: Readonly<{ scope: SignedDownloadScope; request: Readonly<{ documentId: string; purpose: CanonicalDocumentPurpose; idempotencyKey?: string }>; signal?: AbortSignal }>): Promise<DownloadTicketResult> {
    const session = this.getSession();
    if (!input.scope?.guardianId || !input.scope.careSpaceId || !input.scope.childId || !input.scope.contextToken?.trim() || !session?.accessToken || session.guardianId !== input.scope.guardianId || !input.request?.documentId) return { ok: false, code: 'NOT_AUTHORIZED' };
    try {
      const request = { ...input.request, idempotencyKey: input.request.idempotencyKey ?? `document-download-${input.request.documentId}` };
      const raw = await this.transport.post<unknown>('/creciendo/v1/documents/download-ticket', request, { token: session.accessToken, signal: input.signal, idempotencyKey: request.idempotencyKey, headers: input.scope.contextToken ? { 'X-Child-Context': input.scope.contextToken } : {} });
      if (!raw || typeof raw !== 'object' || (raw as Record<string, unknown>).ok !== true || (raw as Record<string, unknown>).status !== 'issued') return { ok: false, code: 'INVALID_RESPONSE' };
      const parsed = parseDownloadTicket((raw as Record<string, unknown>).ticket);
      return parsed.ok ? { ok: true, status: 'issued', ticket: parsed.value } : { ok: false, code: 'INVALID_RESPONSE' };
    } catch (error) { return mapError(error); }
  }

  public async executeDownload(input: Readonly<{ ticket: DownloadTicket; destinationLocalPath: string; write: DownloadWriteAdapter; signal?: AbortSignal }>): Promise<DownloadExecutionResult> {
    if (input.signal?.aborted || !/^documents-cache\/[A-Za-z0-9_-]{1,128}\.(?:jpg|jpeg|png|heic|pdf)$/u.test(input.destinationLocalPath)) return { ok: false, code: input.signal?.aborted ? 'CANCELLED' : 'INVALID_INPUT' };
    const parsed = parseDownloadTicket(input.ticket);
    if (!parsed.ok) return { ok: false, code: 'INVALID_INPUT' };
    let now: Date;
    try { now = this.now(); } catch { return { ok: false, code: 'INVALID_INPUT' }; }
    if (!(now instanceof Date) || !Number.isFinite(now.getTime()) || Date.parse(parsed.value.expiresAt) <= now.getTime()) return { ok: false, code: 'EXPIRED_URL' };
    if (this.consumedTickets.has(parsed.value.id)) return { ok: false, code: 'URL_REUSED' };
    this.consumedTickets.add(parsed.value.id);
    try {
      const response = await this.fetcher(normalizeDevelopmentStorageUrl(parsed.value.downloadUrl, getSupabaseClient().getUrl()), { method: 'GET', signal: input.signal });
      if (!response.ok) return { ok: false, code: 'DOWNLOAD_FAILED' };
      const raw = new Uint8Array(await response.arrayBuffer());
      if (raw.byteLength > 52_428_800) return { ok: false, code: 'DOWNLOAD_FAILED' };
      await input.write(input.destinationLocalPath, raw);
      if (input.signal?.aborted) return { ok: false, code: 'CANCELLED' };
      return { ok: true, localPath: input.destinationLocalPath };
    } catch (error) { return input.signal?.aborted || (error instanceof Error && error.name === 'AbortError') ? { ok: false, code: 'CANCELLED' } : { ok: false, code: 'DOWNLOAD_FAILED' }; }
  }
}

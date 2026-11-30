import { CreciendoApiError } from '../platform/api-errors';
import { CreciendoHttpClient, type HttpRequestOptions } from '../platform/http-client';
import { getSupabaseClient } from '../platform/supabase-client';
import { isCanonicalDocumentPurpose, type CanonicalDocumentPurpose } from './document-contracts';

export interface DocumentListScope { readonly guardianId: string; readonly careSpaceId: string; readonly childId: string; readonly contextToken?: string }
export interface DocumentListTransport { get<T>(path: string, options?: HttpRequestOptions): Promise<T> }
export interface DocumentListClientOptions { readonly transport?: DocumentListTransport; readonly getSession?: () => Readonly<{ accessToken: string; guardianId: string }> | null }
export interface DocumentListItem { readonly id: string; readonly fileName: string; readonly purpose: CanonicalDocumentPurpose; readonly uploadedAt: string; readonly sizeBytes: number; readonly mimeType: string; readonly status: 'active' | 'processing' | 'quarantined' | 'failed' | 'expired' }
export type DocumentListResult = Readonly<{ ok: true; documents: readonly DocumentListItem[]; hasMore: boolean }> | Readonly<{ ok: false; code: 'NETWORK_ERROR' | 'NOT_AUTHORIZED' | 'INVALID_RESPONSE' }>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
const SHA = /^[a-f0-9]{64}$/u;
const MIME = /^[a-z0-9!#$&^_.+-]+\/[a-z0-9!#$&^_.+-]+$/iu;
const INSTANT = (value: unknown): value is string => typeof value === 'string' && Number.isFinite(Date.parse(value));

function record(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null && !Array.isArray(value); }
function mapError(error: unknown): DocumentListResult {
  if (error instanceof CreciendoApiError) {
    if (error.httpStatus === 401 || error.httpStatus === 403) return { ok: false, code: 'NOT_AUTHORIZED' };
    if (error.httpStatus >= 500) return { ok: false, code: 'NETWORK_ERROR' };
    if (error.code === 'NETWORK_ERROR') return { ok: false, code: 'NETWORK_ERROR' };
  }
  return { ok: false, code: 'NETWORK_ERROR' };
}
function status(item: Record<string, unknown>): DocumentListItem['status'] | null {
  if (item.lifecycle === 'active' && item.scanState === 'clean') return 'active';
  if (item.lifecycle === 'processing' || item.lifecycle === 'uploaded' || item.lifecycle === 'reserved') return 'processing';
  if (item.lifecycle === 'quarantined') return 'quarantined';
  if (item.lifecycle === 'failed') return 'failed';
  if (item.lifecycle === 'deleted') return 'expired';
  return null;
}
function parseItem(value: unknown): DocumentListItem | null {
  if (!record(value) || !UUID.test(String(value.id)) || !isCanonicalDocumentPurpose(value.purpose) || typeof value.displayName !== 'string' || value.displayName.length === 0 || value.displayName.length > 256 || !MIME.test(String(value.declaredMimeType)) || (value.detectedMimeType !== null && !MIME.test(String(value.detectedMimeType))) || !Number.isInteger(value.sizeBytes) || Number(value.sizeBytes) <= 0 || Number(value.sizeBytes) > 52_428_800 || !SHA.test(String(value.sha256)) || !INSTANT(value.createdAt) || !INSTANT(value.updatedAt) || (value.deletedAt !== null && !INSTANT(value.deletedAt))) return null;
  const mapped = status(value);
  if (!mapped) return null;
  return Object.freeze({ id: String(value.id), fileName: value.displayName, purpose: value.purpose, uploadedAt: value.createdAt, sizeBytes: Number(value.sizeBytes), mimeType: typeof value.detectedMimeType === 'string' ? value.detectedMimeType : String(value.declaredMimeType), status: mapped });
}

export class DocumentListClient {
  private readonly transport: DocumentListTransport;
  private readonly getSession: NonNullable<DocumentListClientOptions['getSession']>;
  public constructor(options: DocumentListClientOptions = {}) { this.transport = options.transport ?? new CreciendoHttpClient(); this.getSession = options.getSession ?? (() => { const session = getSupabaseClient().getSession(); return session ? { accessToken: session.accessToken, guardianId: session.guardianId } : null; }); }
  public async list(input: Readonly<{ scope: DocumentListScope; cursor?: string; signal?: AbortSignal }>): Promise<DocumentListResult> {
    const session = this.getSession();
    if (!session?.accessToken || session.guardianId !== input.scope.guardianId || !input.scope.careSpaceId || !input.scope.childId || !input.scope.contextToken) return { ok: false, code: 'NOT_AUTHORIZED' };
    try {
      const path = input.cursor ? `/creciendo/v1/documents?cursor=${encodeURIComponent(input.cursor)}` : '/creciendo/v1/documents';
      const raw = await this.transport.get<unknown>(path, { token: session.accessToken, signal: input.signal, headers: { 'X-Child-Context': input.scope.contextToken } });
      if (!record(raw) || raw.version !== 'creciendo.documents.v1' || !Array.isArray(raw.documents) || (raw.nextCursor !== null && typeof raw.nextCursor !== 'string')) return { ok: false, code: 'INVALID_RESPONSE' };
      const documents = raw.documents.map(parseItem);
      if (documents.some((item) => item === null)) return { ok: false, code: 'INVALID_RESPONSE' };
      return { ok: true, documents: documents as DocumentListItem[], hasMore: raw.nextCursor !== null };
    } catch (error) { return mapError(error); }
  }
}

/** Versioned, client-side boundary for Agent Trujillo private-document data. */
export const DOCUMENT_CONTRACT_VERSION = 'private-documents.v1' as const;
export const MAX_DOCUMENT_SIZE_BYTES = 52_428_800;
export const MAX_TICKET_TTL_MS = 300_000;

export type CanonicalDocumentPurpose = 'avatar' | 'vaccine_record' | 'clinical_attachment' | 'generated_report' | 'clinical_source';
export type DocumentBucket = 'avatars' | 'vaccine-documents' | 'clinical-attachments' | 'generated-reports' | 'clinical-sources';
export type DocumentRetentionClass = 'ephemeral_upload' | 'child_record' | 'generated_artifact' | 'clinical_source';
export type DocumentLifecycle = 'reserved' | 'uploaded' | 'processing' | 'active' | 'quarantined' | 'failed' | 'deleted';
export type DocumentScanState = 'pending' | 'clean' | 'infected' | 'unknown' | 'failed';
export type Sha256Hex = string;

export type UploadTicket = Readonly<{
  kind: 'upload'; id: string; documentId: string; audience: 'guardian'; uploadUrl: string;
  requiredHeaders: Readonly<Record<string, string>>; sizeBytes: number; mimeType: string; sha256: Sha256Hex;
  issuedAt: string; expiresAt: string; nonceSha256: Sha256Hex;
}>;

export type DownloadTicket = Readonly<{
  kind: 'download'; id: string; documentId: string; audience: 'guardian'; downloadUrl: string;
  displayName: string; contentDisposition: 'attachment'; auditId: string; issuedAt: string; expiresAt: string; nonceSha256: Sha256Hex;
}>;

export type UploadTicketRequest = Readonly<{
  purpose: CanonicalDocumentPurpose; fileName: string; declaredMimeType: string; sizeBytes: number;
  checksum: Readonly<{ algorithm: 'sha256'; value: Sha256Hex }>;
  consent: Readonly<{ granted: true; purpose: 'document_upload' }>;
  retentionClass: DocumentRetentionClass; idempotencyKey: string;
}>;

export type ExtractionDraft = Readonly<{
  id: string; documentId: string; documentSha256: Sha256Hex; processor: string; processorVersion: string;
  schemaVersion: string; outputSha256: Sha256Hex; status: 'draft';
  candidates: readonly Readonly<{
    field: 'vaccine_name' | 'vaccine_date' | 'measurement' | 'medication_declaration' | 'development_observation' | 'note';
    value: string; source: Readonly<{ page: number; start: number; end: number }>;
    confidence: number; trust: 'untrusted'; confirmationRequired: true;
  }>[];
  warnings: readonly string[]; createdAt: string; expiresAt: string;
}>;

export type ContractParseResult<T> = Readonly<{ ok: true; value: T }> | Readonly<{ ok: false; code: 'INVALID_INPUT' }>;

/** @deprecated Migrate screen labels to CanonicalDocumentPurpose in CR-07-07+. */
export type DocumentPurpose = 'GROWTH_RECORD' | 'IMMUNIZATION_CARNET' | 'PRESCRIPTION' | 'LAB_RESULT' | 'GENERAL_NOTE' | CanonicalDocumentPurpose;
/** @deprecated Kept only while the pre-contract screens are migrated. */
export type DocumentLifecycleState = 'DRAFT' | 'UPLOADING' | 'PROCESSING_OCR' | 'CONFIRMED' | 'ARCHIVED' | 'FAILED';
/** @deprecated Legacy presentation model; transport must use the canonical contracts above. */
export interface DocumentMetadata { documentId: string; childId: string; careSpaceId: string; guardianId: string; purpose: DocumentPurpose; fileName: string; mimeType: string; sizeBytes: number; sha256Checksum?: string; state: DocumentLifecycleState; createdAt: string; updatedAt: string }
/** @deprecated Legacy request; CR-07-05 will replace it with UploadTicketRequest. */
export interface DocumentUploadTicketRequest { childId: string; careSpaceId: string; purpose: DocumentPurpose; fileName: string; mimeType: string; sizeBytes: number }
/** @deprecated Legacy result; CR-07-05 will replace it with ContractParseResult<UploadTicket>. */
export type DocumentUploadTicketResult = { status: 'success'; ticket: { documentId: string; uploadUrl: string; expiresAt: string; headers: Record<string, string> } } | { status: 'error'; code: 'FILE_TOO_LARGE' | 'UNSUPPORTED_MIME' | 'UNAUTHORIZED' | 'NETWORK_ERROR'; message: string };
export interface SignedDownloadRequest { documentId: string; childId: string; careSpaceId: string }
/** @deprecated Legacy result; CR-07-06 will replace it with ContractParseResult<DownloadTicket>. */
export type SignedDownloadResult = { status: 'success'; download: { documentId: string; signedUrl: string; expiresAt: string } } | { status: 'error'; code: 'NOT_FOUND' | 'EXPIRED_LINK' | 'UNAUTHORIZED' | 'NETWORK_ERROR'; message: string };
/** @deprecated Legacy OCR view model. ExtractionDraft is the trusted boundary type. */
export interface OcrdraftData { documentId: string; extractedFields: Record<string, string | number | null>; confidenceScore: number; requiresGuardianConfirmation: boolean }

const MIME_PATTERN = /^[a-z0-9!#$&^_.+-]+\/[a-z0-9!#$&^_.+-]+$/iu;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
const SHA256_PATTERN = /^[a-f0-9]{64}$/u;
const ISO_INSTANT_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?(?:Z|[+-]\d{2}:\d{2})$/u;

function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === 'object' && value !== null && !Array.isArray(value); }
function hasExactKeys(value: Record<string, unknown>, keys: readonly string[]): boolean { const allowed = new Set(keys); return Object.keys(value).length === allowed.size && Object.keys(value).every((key) => allowed.has(key)); }
function isUuid(value: unknown): value is string { return typeof value === 'string' && UUID_PATTERN.test(value); }
function isSha256(value: unknown): value is Sha256Hex { return typeof value === 'string' && SHA256_PATTERN.test(value); }
function isInstant(value: unknown): value is string { return typeof value === 'string' && ISO_INSTANT_PATTERN.test(value) && Number.isFinite(Date.parse(value)); }
const LOCAL_DEVELOPMENT_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '10.0.2.2']);
function isUploadUrl(value: unknown): value is string { if (typeof value !== 'string') return false; try { const url = new URL(value); return (url.protocol === 'https:' || (url.protocol === 'http:' && LOCAL_DEVELOPMENT_HOSTS.has(url.hostname))) && url.username === '' && url.password === ''; } catch { return false; } }
function isPrivateDownloadUrl(value: unknown): value is string { if (typeof value !== 'string') return false; try { const url = new URL(value); return (url.protocol === 'https:' || (url.protocol === 'http:' && LOCAL_DEVELOPMENT_HOSTS.has(url.hostname))) && url.username === '' && url.password === ''; } catch { return false; } }
function isMime(value: unknown): value is string { return typeof value === 'string' && value.length <= 128 && MIME_PATTERN.test(value); }
function isTicketTimeValid(value: { issuedAt: string; expiresAt: string }): boolean { const ttl = Date.parse(value.expiresAt) - Date.parse(value.issuedAt); return ttl > 0 && ttl <= MAX_TICKET_TTL_MS; }
function freeze<T>(value: T): T { if (value && typeof value === 'object' && !Object.isFrozen(value)) { Object.values(value as Record<string, unknown>).forEach((child) => freeze(child)); Object.freeze(value); } return value; }
function invalid<T>(): ContractParseResult<T> { return Object.freeze({ ok: false as const, code: 'INVALID_INPUT' as const }); }
function valid<T>(value: T): ContractParseResult<T> { return Object.freeze({ ok: true as const, value: freeze(value) }); }

export function isCanonicalDocumentPurpose(value: unknown): value is CanonicalDocumentPurpose { return value === 'avatar' || value === 'vaccine_record' || value === 'clinical_attachment' || value === 'generated_report' || value === 'clinical_source'; }

export function parseUploadTicket(input: unknown): ContractParseResult<UploadTicket> {
  if (!isRecord(input) || !hasExactKeys(input, ['kind', 'id', 'documentId', 'audience', 'uploadUrl', 'requiredHeaders', 'sizeBytes', 'mimeType', 'sha256', 'issuedAt', 'expiresAt', 'nonceSha256'])) return invalid();
  const headers = input.requiredHeaders;
  if (!isRecord(headers) || headers['x-upsert'] !== 'false' || Object.values(headers).some((header) => typeof header !== 'string')) return invalid();
  if (input.kind !== 'upload' || !isUuid(input.id) || !isUuid(input.documentId) || input.audience !== 'guardian' || !isUploadUrl(input.uploadUrl) || !Number.isInteger(input.sizeBytes) || Number(input.sizeBytes) <= 0 || Number(input.sizeBytes) > MAX_DOCUMENT_SIZE_BYTES || !isMime(input.mimeType) || !isSha256(input.sha256) || !isInstant(input.issuedAt) || !isInstant(input.expiresAt) || !isSha256(input.nonceSha256) || !isTicketTimeValid({ issuedAt: input.issuedAt, expiresAt: input.expiresAt })) return invalid();
  return valid(input as UploadTicket);
}

export function parseDownloadTicket(input: unknown): ContractParseResult<DownloadTicket> {
  if (!isRecord(input) || !hasExactKeys(input, ['kind', 'id', 'documentId', 'audience', 'downloadUrl', 'displayName', 'contentDisposition', 'auditId', 'issuedAt', 'expiresAt', 'nonceSha256'])) return invalid();
  if (input.kind !== 'download' || !isUuid(input.id) || !isUuid(input.documentId) || input.audience !== 'guardian' || !isPrivateDownloadUrl(input.downloadUrl) || typeof input.displayName !== 'string' || input.displayName.trim().length === 0 || input.displayName.length > 256 || input.contentDisposition !== 'attachment' || !isUuid(input.auditId) || !isInstant(input.issuedAt) || !isInstant(input.expiresAt) || !isSha256(input.nonceSha256) || !isTicketTimeValid({ issuedAt: input.issuedAt, expiresAt: input.expiresAt })) return invalid();
  return valid(input as DownloadTicket);
}

const DRAFT_FIELDS = ['vaccine_name', 'vaccine_date', 'measurement', 'medication_declaration', 'development_observation', 'note'] as const;
export function parseExtractionDraft(input: unknown): ContractParseResult<ExtractionDraft> {
  if (!isRecord(input) || !hasExactKeys(input, ['id', 'documentId', 'documentSha256', 'processor', 'processorVersion', 'schemaVersion', 'outputSha256', 'status', 'candidates', 'warnings', 'createdAt', 'expiresAt']) || !isUuid(input.id) || !isUuid(input.documentId) || !isSha256(input.documentSha256) || typeof input.processor !== 'string' || input.processor.trim().length === 0 || input.processor.length > 128 || typeof input.processorVersion !== 'string' || input.processorVersion.trim().length === 0 || input.processorVersion.length > 128 || typeof input.schemaVersion !== 'string' || input.schemaVersion.trim().length === 0 || input.schemaVersion.length > 128 || !isSha256(input.outputSha256) || input.status !== 'draft' || !Array.isArray(input.candidates) || input.candidates.length > 200 || !Array.isArray(input.warnings) || input.warnings.length > 100 || !input.warnings.every((warning) => typeof warning === 'string' && warning.trim().length > 0 && warning.length <= 256) || !isInstant(input.createdAt) || !isInstant(input.expiresAt) || Date.parse(input.expiresAt) <= Date.parse(input.createdAt)) return invalid();
  for (const candidate of input.candidates) {
    if (!isRecord(candidate) || !hasExactKeys(candidate, ['field', 'value', 'source', 'confidence', 'trust', 'confirmationRequired']) || !DRAFT_FIELDS.includes(candidate.field as typeof DRAFT_FIELDS[number]) || typeof candidate.value !== 'string' || candidate.value.trim().length === 0 || candidate.value.length > 2000 || !isRecord(candidate.source) || !hasExactKeys(candidate.source, ['page', 'start', 'end']) || !Number.isInteger(candidate.source.page) || Number(candidate.source.page) < 1 || Number(candidate.source.page) > 10000 || !Number.isInteger(candidate.source.start) || Number(candidate.source.start) < 0 || !Number.isInteger(candidate.source.end) || Number(candidate.source.end) <= Number(candidate.source.start) || typeof candidate.confidence !== 'number' || !Number.isFinite(candidate.confidence) || candidate.confidence < 0 || candidate.confidence > 1 || candidate.trust !== 'untrusted' || candidate.confirmationRequired !== true) return invalid();
  }
  return valid(input as ExtractionDraft);
}

const TRANSITIONS: Readonly<Record<DocumentLifecycle, readonly DocumentLifecycle[]>> = { reserved: ['uploaded', 'failed', 'deleted'], uploaded: ['processing', 'quarantined', 'failed', 'deleted'], processing: ['active', 'quarantined', 'failed', 'deleted'], active: ['quarantined', 'deleted'], quarantined: ['deleted'], failed: ['deleted'], deleted: [] };
export function validDocumentTransition(from: DocumentLifecycle, to: DocumentLifecycle): boolean { return TRANSITIONS[from].includes(to); }

export class DocumentContractsValidator {
  public static isValidMimeType(mimeType: string): boolean { return typeof mimeType === 'string' && ['image/jpeg', 'image/png', 'image/heic', 'application/pdf'].includes(mimeType.toLowerCase()); }
  public static isValidFileSize(sizeBytes: number, maxMb = MAX_DOCUMENT_SIZE_BYTES / (1024 * 1024)): boolean { return Number.isFinite(sizeBytes) && sizeBytes > 0 && sizeBytes <= maxMb * 1024 * 1024; }
}

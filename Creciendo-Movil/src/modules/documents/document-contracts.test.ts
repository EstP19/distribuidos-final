import {
  DocumentContractsValidator,
  MAX_DOCUMENT_SIZE_BYTES,
  parseDownloadTicket,
  parseExtractionDraft,
  parseUploadTicket,
  validDocumentTransition,
} from './document-contracts';

const IDS = {
  ticket: '11111111-1111-4111-8111-111111111111',
  document: '22222222-2222-4222-8222-222222222222',
  audit: '33333333-3333-4333-8333-333333333333',
};
const HASH = 'a'.repeat(64);
const TIMES = { issuedAt: '2026-08-30T12:00:00.000Z', expiresAt: '2026-08-30T12:02:00.000Z' };

function uploadTicket(overrides: Record<string, unknown> = {}) {
  return {
    kind: 'upload', id: IDS.ticket, documentId: IDS.document, audience: 'guardian',
    uploadUrl: 'https://storage.example.test/upload',
    requiredHeaders: { 'content-type': 'image/jpeg', 'x-upsert': 'false' },
    sizeBytes: 1024, mimeType: 'image/jpeg', sha256: HASH, ...TIMES,
    nonceSha256: HASH, ...overrides,
  };
}

function downloadTicket(overrides: Record<string, unknown> = {}) {
  return {
    kind: 'download', id: IDS.ticket, documentId: IDS.document, audience: 'guardian',
    downloadUrl: 'https://storage.example.test/download', displayName: 'vaccines.pdf',
    contentDisposition: 'attachment', auditId: IDS.audit, ...TIMES, nonceSha256: HASH, ...overrides,
  };
}

describe('DocumentContracts', () => {
  test('accepts the exact private upload ticket and freezes the result', () => {
    const result = parseUploadTicket(uploadTicket());
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.kind).toBe('upload');
      expect(Object.isFrozen(result.value)).toBe(true);
      expect(Object.isFrozen(result.value.requiredHeaders)).toBe(true);
    }
  });

  test('rejects upload tickets that could permit overwrite, non-HTTPS access, or a long-lived URL', () => {
    expect(parseUploadTicket(uploadTicket({ requiredHeaders: { 'x-upsert': 'true' } })).ok).toBe(false);
    expect(parseUploadTicket(uploadTicket({ uploadUrl: 'http://storage.example.test/upload' })).ok).toBe(false);
    expect(parseUploadTicket(uploadTicket({ expiresAt: '2026-08-30T12:06:00.000Z' })).ok).toBe(false);
    expect(parseUploadTicket(uploadTicket({ unexpected: true })).ok).toBe(false);
  });

  test('accepts private download tickets only with attachment disposition and a UUID audit id', () => {
    const result = parseDownloadTicket(downloadTicket());
    expect(result.ok).toBe(true);
    expect(parseDownloadTicket(downloadTicket({ downloadUrl: 'http://10.0.2.2:54321/storage/v1/object/sign/private/file' })).ok).toBe(true);
    expect(parseDownloadTicket(downloadTicket({ downloadUrl: 'http://remote.example.test/storage/v1/object/sign/private/file' })).ok).toBe(false);
    expect(parseDownloadTicket(downloadTicket({ contentDisposition: 'inline' })).ok).toBe(false);
    expect(parseDownloadTicket(downloadTicket({ auditId: 'not-a-uuid' })).ok).toBe(false);
  });

  test('rejects malformed or expired download ticket data before it reaches UI state', () => {
    expect(parseDownloadTicket(downloadTicket({ documentId: 'foreign-id' })).ok).toBe(false);
    expect(parseDownloadTicket(downloadTicket({ issuedAt: '2026-08-30T12:03:00.000Z' })).ok).toBe(false);
    expect(parseDownloadTicket(downloadTicket({ expiresAt: '2026-08-30T11:59:00.000Z' })).ok).toBe(false);
  });

  test('keeps extraction drafts explicitly untrusted and confirmation-required', () => {
    const result = parseExtractionDraft({
      id: IDS.ticket, documentId: IDS.document, documentSha256: HASH,
      processor: 'test-processor', processorVersion: '1', schemaVersion: 'draft.v1', outputSha256: HASH,
      status: 'draft', candidates: [{ field: 'vaccine_name', value: 'Example vaccine', source: { page: 1, start: 0, end: 10 }, confidence: 0.9, trust: 'untrusted', confirmationRequired: true }],
      warnings: [], createdAt: TIMES.issuedAt, expiresAt: TIMES.expiresAt,
    });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value.candidates[0].confirmationRequired).toBe(true);
    expect(parseExtractionDraft({ status: 'confirmed' }).ok).toBe(false);
  });

  test('exposes closed lifecycle transitions and no transition out of deleted', () => {
    expect(validDocumentTransition('reserved', 'uploaded')).toBe(true);
    expect(validDocumentTransition('active', 'reserved')).toBe(false);
    expect(validDocumentTransition('deleted', 'active')).toBe(false);
  });

  test('keeps legacy UI helpers conservative', () => {
    expect(DocumentContractsValidator.isValidMimeType('image/jpeg')).toBe(true);
    expect(DocumentContractsValidator.isValidMimeType('application/x-executable')).toBe(false);
    expect(DocumentContractsValidator.isValidFileSize(MAX_DOCUMENT_SIZE_BYTES)).toBe(true);
    expect(DocumentContractsValidator.isValidFileSize(MAX_DOCUMENT_SIZE_BYTES + 1)).toBe(false);
    expect(DocumentContractsValidator.isValidFileSize(Number.NaN)).toBe(false);
  });
});

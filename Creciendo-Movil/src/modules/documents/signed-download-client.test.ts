import { normalizeDevelopmentStorageUrl, SignedDownloadClient, SignedDownloadTransport } from './signed-download-client';

const HASH = 'a'.repeat(64);
const ticket = { kind: 'download' as const, id: '11111111-1111-4111-8111-111111111111', documentId: '22222222-2222-4222-8222-222222222222', audience: 'guardian' as const, downloadUrl: 'https://storage.example.test/download', displayName: 'result.pdf', contentDisposition: 'attachment' as const, auditId: '33333333-3333-4333-8333-333333333333', issuedAt: '2026-08-30T12:00:00.000Z', expiresAt: '2026-08-30T12:02:00.000Z', nonceSha256: HASH };
const scope = { guardianId: 'guardian-1', careSpaceId: 'space-1', childId: 'child-1', contextToken: 'context-1' };

describe('SignedDownloadClient', () => {
  test('maps the local Supabase signed URL to the Android host bridge only in development', () => {
    expect(normalizeDevelopmentStorageUrl('http://127.0.0.1:54321/storage/v1/object/sign/private/file.png?token=x', 'http://10.0.2.2:54321')).toBe('http://10.0.2.2:54321/storage/v1/object/sign/private/file.png?token=x');
    expect(normalizeDevelopmentStorageUrl('https://project.supabase.co/storage/v1/object/sign/private/file.png?token=x', 'https://project.supabase.co')).toBe('https://project.supabase.co/storage/v1/object/sign/private/file.png?token=x');
  });

  test('requests a canonical private download ticket with the authenticated scope', async () => {
    const post = jest.fn().mockResolvedValue({ ok: true, status: 'issued', ticket });
    const transport: SignedDownloadTransport = { post };
    const client = new SignedDownloadClient({ transport, getSession: () => ({ accessToken: 'token-1', guardianId: 'guardian-1' }) });
    const result = await client.requestDownloadTicket({ scope, request: { documentId: ticket.documentId, purpose: 'clinical_attachment' } });
    expect(result.ok).toBe(true);
    expect(post).toHaveBeenCalledWith('/creciendo/v1/documents/download-ticket', { documentId: ticket.documentId, purpose: 'clinical_attachment', idempotencyKey: `document-download-${ticket.documentId}` }, expect.objectContaining({ token: 'token-1', idempotencyKey: `document-download-${ticket.documentId}`, headers: { 'X-Child-Context': 'context-1' } }));
  });

  test('fails closed when the active child context is missing', async () => {
    const post = jest.fn();
    const client = new SignedDownloadClient({ transport: { post }, getSession: () => ({ accessToken: 'token-1', guardianId: 'guardian-1' }) });
    await expect(client.requestDownloadTicket({ scope: { guardianId: 'guardian-1', careSpaceId: 'space-1', childId: 'child-1' }, request: { documentId: ticket.documentId, purpose: 'clinical_attachment' } })).resolves.toMatchObject({ ok: false, code: 'NOT_AUTHORIZED' });
    expect(post).not.toHaveBeenCalled();
  });

  test('rejects malformed backend tickets and never fabricates a URL', async () => {
    const post = jest.fn().mockResolvedValue({ ok: true, status: 'issued', ticket: { ...ticket, downloadUrl: 'http://not-private.test/file' } });
    const client = new SignedDownloadClient({ transport: { post }, getSession: () => ({ accessToken: 'token-1', guardianId: 'guardian-1' }) });
    await expect(client.requestDownloadTicket({ scope, request: { documentId: ticket.documentId, purpose: 'clinical_attachment' } })).resolves.toMatchObject({ ok: false, code: 'INVALID_RESPONSE' });
  });

  test('downloads once to a protected destination, checks expiry, and rejects URL reuse', async () => {
    const fetcher = jest.fn().mockResolvedValue({ ok: true, arrayBuffer: async () => new Uint8Array([1, 2, 3]).buffer });
    const write = jest.fn().mockResolvedValue(undefined);
    const client = new SignedDownloadClient({ transport: { post: jest.fn() }, getSession: () => null, fetcher, now: () => new Date('2026-08-30T12:01:00.000Z') });
    await expect(client.executeDownload({ ticket, destinationLocalPath: 'documents-cache/result.pdf', write })).resolves.toMatchObject({ ok: true, localPath: 'documents-cache/result.pdf' });
    expect(write).toHaveBeenCalledWith('documents-cache/result.pdf', expect.any(Uint8Array));
    await expect(client.executeDownload({ ticket, destinationLocalPath: 'documents-cache/result.pdf', write })).resolves.toMatchObject({ ok: false, code: 'URL_REUSED' });
  });

  test('fails before network access for expired or unprotected destinations', async () => {
    const fetcher = jest.fn();
    const client = new SignedDownloadClient({ transport: { post: jest.fn() }, getSession: () => null, fetcher, now: () => new Date('2026-08-30T12:03:00.000Z') });
    await expect(client.executeDownload({ ticket, destinationLocalPath: '/tmp/result.pdf', write: jest.fn() })).resolves.toMatchObject({ ok: false, code: 'INVALID_INPUT' });
    expect(fetcher).not.toHaveBeenCalled();
  });
});

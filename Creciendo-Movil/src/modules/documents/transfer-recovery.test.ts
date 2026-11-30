import { TransferRecovery } from './transfer-recovery';

describe('TransferRecovery', () => {
  let recovery: TransferRecovery;
  const scope = { guardianId: 'g-1', childId: 'ch_1', careSpaceId: 'cs_1' };

  beforeEach(() => {
    recovery = new TransferRecovery();
  });

  test('returns resumable state for active pending transfer', () => {
    recovery.registerTransfer({
      id: 't1',
      ...scope,
      checksumSha256: 'a'.repeat(64),
      bytesUploaded: 500,
      totalBytes: 1000,
      ticketExpiresAt: new Date(Date.now() + 100000).toISOString(),
    });

    const result = recovery.checkRecovery(scope, 'a'.repeat(64));
    expect(result.status).toBe('resumable');
    if (result.status === 'resumable') {
      expect(result.resumeOffsetBytes).toBe(500);
    }
  });

  test('detects completed duplicate transfers', () => {
    recovery.markCompleted(scope, 'a'.repeat(64), '22222222-2222-4222-8222-222222222222');

    const result = recovery.checkRecovery(scope, 'a'.repeat(64));
    expect(result.status).toBe('duplicate_already_completed');
    if (result.status === 'duplicate_already_completed') {
      expect(result.documentId).toBe('22222222-2222-4222-8222-222222222222');
    }
  });

  test('detects expired ticket needing renewal', () => {
    recovery.registerTransfer({
      id: 't2',
      ...scope,
      checksumSha256: 'b'.repeat(64),
      bytesUploaded: 200,
      totalBytes: 1000,
      ticketExpiresAt: new Date(Date.now() - 1000).toISOString(),
    });

    const result = recovery.checkRecovery(scope, 'b'.repeat(64));
    expect(result.status).toBe('expired_needs_new_ticket');
  });

  test('clears scope on child context change', () => {
    recovery.registerTransfer({
      id: 't3',
      ...scope,
      checksumSha256: 'c'.repeat(64),
      bytesUploaded: 100,
      totalBytes: 500,
      ticketExpiresAt: new Date(Date.now() + 100000).toISOString(),
    });

    recovery.clearScope(scope);

    const result = recovery.checkRecovery(scope, 'c'.repeat(64));
    expect(result.status).toBe('none');
  });

  test('does not reveal a completed document across guardians or care spaces', () => {
    recovery.markCompleted(scope, 'd'.repeat(64), '33333333-3333-4333-8333-333333333333');
    expect(recovery.checkRecovery({ ...scope, guardianId: 'g-2' }, 'd'.repeat(64))).toEqual({ status: 'none' });
    expect(recovery.checkRecovery({ ...scope, careSpaceId: 'cs-2' }, 'd'.repeat(64))).toEqual({ status: 'none' });
  });

  test('cancellation removes pending work and prevents a stale resume', () => {
    recovery.registerTransfer({ ...scope, id: 't-cancel', checksumSha256: 'e'.repeat(64), bytesUploaded: 0, totalBytes: 10, ticketExpiresAt: new Date(Date.now() + 100000).toISOString() });
    expect(recovery.cancelTransfer(scope, 'e'.repeat(64))).toBe(true);
    expect(recovery.checkRecovery(scope, 'e'.repeat(64))).toEqual({ status: 'none' });
  });

  test('rejects malformed or impossible transfer records without storing them', () => {
    expect(() => recovery.registerTransfer({ ...scope, id: 'bad', checksumSha256: 'invalid', bytesUploaded: 20, totalBytes: 10, ticketExpiresAt: 'bad' })).toThrow();
    expect(recovery.checkRecovery(scope, 'f'.repeat(64))).toEqual({ status: 'none' });
  });
});

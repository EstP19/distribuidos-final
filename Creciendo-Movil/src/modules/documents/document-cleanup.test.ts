import { DocumentCleanup } from './document-cleanup';
import { TemporaryFileRegistry } from './temporary-file-registry';

describe('DocumentCleanup', () => {
  let registry: TemporaryFileRegistry;
  let cleanup: DocumentCleanup;

  beforeEach(() => {
    registry = new TemporaryFileRegistry();
    cleanup = new DocumentCleanup(registry, { removeFile: async () => undefined });
  });

  test('cleans up child scope files and cancels active transfers on child switch', async () => {
    cleanup.registerTempFile({ fileId: 'f1', guardianId: 'g-1', childId: 'ch_1', careSpaceId: 'cs-1', localPath: 'documents-cache/f1.jpg', sizeBytes: 1000, sha256: 'a'.repeat(64) });
    cleanup.registerTempFile({ fileId: 'f2', guardianId: 'g-1', childId: 'ch_2', careSpaceId: 'cs-1', localPath: 'documents-cache/f2.jpg', sizeBytes: 1000, sha256: 'b'.repeat(64) });

    const mockCancelTransfers = jest.fn().mockReturnValue(2);

    const report = await cleanup.executeScopeCleanup('SCOPE_SWITCH', { guardianId: 'g-1', childId: 'ch_1', careSpaceId: 'cs-1' }, mockCancelTransfers);

    expect(report.success).toBe(true);
    expect(report.reason).toBe('SCOPE_SWITCH');
    expect(report.filesPurgedCount).toBe(1);
    expect(report.activeTransfersCancelledCount).toBe(2);
  });

  test('cleans up all files on logout', async () => {
    cleanup.registerTempFile({ fileId: 'f1', guardianId: 'g-1', childId: 'ch_1', careSpaceId: 'cs-1', localPath: 'documents-cache/f1.jpg', sizeBytes: 1000, sha256: 'a'.repeat(64) });

    const report = await cleanup.executeScopeCleanup('LOGOUT');

    expect(report.success).toBe(true);
    expect(registry.getTotalSizeBytes()).toBe(0);
  });

  test('deletes physical scoped copies and reports failed deletion without exposing paths', async () => {
    const removeFile = jest.fn().mockRejectedValue(new Error('disk unavailable'));
    const failedCleanup = new DocumentCleanup(registry, { removeFile });
    failedCleanup.registerTempFile({ fileId: 'f3', guardianId: 'g-1', childId: 'ch-1', careSpaceId: 'cs-1', localPath: 'documents-cache/f3.pdf', sizeBytes: 1000, sha256: 'c'.repeat(64) });
    const report = await failedCleanup.executeScopeCleanup('EXPIRED', { guardianId: 'g-1', childId: 'ch-1', careSpaceId: 'cs-1' });
    expect(removeFile).toHaveBeenCalledWith('documents-cache/f3.pdf');
    expect(report.success).toBe(false);
    expect(report.filesPurgedCount).toBe(0);
  });

  test('does not clean another guardian scope', async () => {
    const removeFile = jest.fn().mockResolvedValue(undefined);
    const isolatedCleanup = new DocumentCleanup(registry, { removeFile });
    isolatedCleanup.registerTempFile({ fileId: 'f4', guardianId: 'g-2', childId: 'ch-1', careSpaceId: 'cs-1', localPath: 'documents-cache/f4.jpg', sizeBytes: 1000, sha256: 'd'.repeat(64) });
    await isolatedCleanup.executeScopeCleanup('SCOPE_SWITCH', { guardianId: 'g-1', childId: 'ch-1', careSpaceId: 'cs-1' });
    expect(removeFile).not.toHaveBeenCalled();
  });
});

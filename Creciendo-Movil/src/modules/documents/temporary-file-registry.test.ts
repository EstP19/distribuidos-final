import { TemporaryFileRegistry, TempFileScope } from './temporary-file-registry';

const scope: TempFileScope = { guardianId: 'guardian-1', careSpaceId: 'space-1', childId: 'child-1' };

describe('TemporaryFileRegistry', () => {
  test('registers opaque, scoped temporary files and returns immutable records', () => {
    const registry = new TemporaryFileRegistry(5, () => new Date('2026-08-30T12:00:00.000Z'));
    const result = registry.registerScopedTempFile({ ...scope, fileId: 'opaque-1', localPath: 'documents-cache/opaque-1.jpg', sizeBytes: 1024, sha256: 'a'.repeat(64), ttlMinutes: 60 });
    expect(result.ok).toBe(true);
    expect(registry.getTempFile('opaque-1', scope)?.localPath).toBe('documents-cache/opaque-1.jpg');
    expect(Object.isFrozen(registry.getTempFile('opaque-1', scope))).toBe(true);
  });

  test('denies a foreign guardian, care space, or child', () => {
    const registry = new TemporaryFileRegistry();
    registry.registerScopedTempFile({ ...scope, fileId: 'opaque-1', localPath: 'documents-cache/opaque-1.pdf', sizeBytes: 1024, sha256: 'a'.repeat(64) });
    expect(registry.getTempFile('opaque-1', { ...scope, guardianId: 'guardian-2' })).toBeNull();
    expect(registry.getTempFile('opaque-1', { ...scope, careSpaceId: 'space-2' })).toBeNull();
    expect(registry.getTempFile('opaque-1', { ...scope, childId: 'child-2' })).toBeNull();
  });

  test('rejects paths that can escape the protected cache and malformed records', () => {
    const registry = new TemporaryFileRegistry();
    expect(registry.registerScopedTempFile({ ...scope, fileId: '../secret', localPath: '../secret.pdf', sizeBytes: 1024, sha256: 'a'.repeat(64) }).ok).toBe(false);
    expect(registry.registerScopedTempFile({ ...scope, fileId: 'opaque-1', localPath: 'documents-cache/opaque-1.pdf', sizeBytes: 0, sha256: 'invalid' }).ok).toBe(false);
  });

  test('expires records and clears only the requested complete scope', () => {
    let now = new Date('2026-08-30T12:00:00.000Z');
    const registry = new TemporaryFileRegistry(5, () => now);
    registry.registerScopedTempFile({ ...scope, fileId: 'opaque-1', localPath: 'documents-cache/opaque-1.pdf', sizeBytes: 1024, sha256: 'a'.repeat(64), ttlMinutes: 1 });
    registry.registerScopedTempFile({ ...scope, childId: 'child-2', fileId: 'opaque-2', localPath: 'documents-cache/opaque-2.pdf', sizeBytes: 1024, sha256: 'b'.repeat(64) });
    now = new Date('2026-08-30T12:02:00.000Z');
    expect(registry.getTempFile('opaque-1', scope)).toBeNull();
    expect(registry.clearScope(scope)).toBe(0);
    expect(registry.getTempFile('opaque-2', { ...scope, childId: 'child-2' })).toBeTruthy();
  });

  test('enforces the byte quota', () => {
    const registry = new TemporaryFileRegistry(1);
    expect(registry.registerScopedTempFile({ ...scope, fileId: 'opaque-1', localPath: 'documents-cache/opaque-1.pdf', sizeBytes: 1024 * 1024 + 1, sha256: 'a'.repeat(64) }).ok).toBe(false);
  });
});

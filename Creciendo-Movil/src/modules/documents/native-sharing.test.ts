import { NativeSharing } from './native-sharing';
import { File, Paths } from 'expo-file-system';

describe('NativeSharing', () => {
  test('does not open sharing when the native copy write rejects', async () => {
    const source = new File(Paths.cache, 'sdk58-share-failure.txt');
    await source.write('private report');
    const writeSpy = jest.spyOn(File.prototype, 'write').mockRejectedValueOnce(new Error('write failed'));
    const shareAsync = jest.fn(async () => 'shared' as const);
    try {
      const service = new NativeSharing({
        share: { isAvailableAsync: async () => true, shareAsync },
        createShareCopyPath: () => new File(Paths.cache, 'sdk58-failed-copy.txt').uri,
      });
      await expect(service.shareDocument({ localFilePath: source.uri, mimeType: 'text/plain' })).resolves.toMatchObject({ status: 'error', code: 'SHARE_FAILED' });
      expect(shareAsync).not.toHaveBeenCalled();
    } finally {
      writeSpy.mockRestore();
      if (source.exists) source.delete();
    }
  });

  test('waits for the native copy to finish writing before opening the share sheet', async () => {
    const source = new File(Paths.cache, 'sdk58-share-source.txt');
    await source.write('private report');
    const copy = new File(Paths.cache, 'sdk58-share-copy.txt');
    const originalWrite = File.prototype.write;
    let finishWrite!: () => void;
    let notifyWriteStarted!: () => void;
    const writeStarted = new Promise<void>((resolve) => { notifyWriteStarted = resolve; });
    const writePending = new Promise<void>((resolve) => { finishWrite = resolve; });
    const writeSpy = jest.spyOn(File.prototype, 'write').mockImplementation(function (this: File, ...args) {
      notifyWriteStarted();
      return writePending.then(() => originalWrite.apply(this, args));
    });
    const shareAsync = jest.fn(async () => 'shared' as const);
    try {
      const service = new NativeSharing({
        share: { isAvailableAsync: async () => true, shareAsync },
        createShareCopyPath: () => copy.uri,
      });
      const operation = service.shareDocument({ localFilePath: source.uri, mimeType: 'text/plain' });
      await writeStarted;
      await Promise.resolve();
      const sharedBeforeWriteFinished = shareAsync.mock.calls.length > 0;
      finishWrite();
      const result = await operation;
      expect(sharedBeforeWriteFinished).toBe(false);
      expect(result.status).toBe('success');
      expect(shareAsync).toHaveBeenCalledTimes(1);
      expect(copy.exists).toBe(false);
    } finally {
      finishWrite();
      writeSpy.mockRestore();
      if (source.exists) source.delete();
      if (copy.exists) copy.delete();
    }
  });

  const makeService = (shareResult: 'shared' | 'dismissed' = 'shared') => {
    const files = new Map<string, Uint8Array>([['file:///protected/doc.jpg', new Uint8Array([1, 2, 3])]]);
    const copy = jest.fn(async (source: string, destination: string) => { const bytes = files.get(source); if (!bytes) throw new Error('missing'); files.set(destination, bytes); });
    const remove = jest.fn(async (path: string) => { files.delete(path); });
    const service = new NativeSharing({
      fileSystem: { exists: async (path) => files.has(path), size: async (path) => files.get(path)?.byteLength ?? null, copy, remove },
      share: { isAvailableAsync: async () => true, shareAsync: async () => shareResult },
      createShareCopyPath: () => 'file:///share-copy/doc.jpg',
    });
    return { service, copy, remove };
  };

  test('shares document successfully', async () => {
    const { service, copy, remove } = makeService();
    const result = await service.shareDocument({
      localFilePath: 'file:///protected/doc.jpg',
      mimeType: 'image/jpeg',
      dialogTitle: 'Compartir Carné',
    });

    expect(result.status).toBe('success');
    if (result.status === 'success') {
      expect(result.action).toBe('shared');
    }
    expect(copy).toHaveBeenCalledWith('file:///protected/doc.jpg', 'file:///share-copy/doc.jpg');
    expect(remove).toHaveBeenCalledWith('file:///share-copy/doc.jpg');
  });

  test('returns error when file path is missing', async () => {
    const { service } = makeService();
    const result = await service.shareDocument({
      localFilePath: '',
      mimeType: 'image/jpeg',
    });

    expect(result.status).toBe('error');
    if (result.status === 'error') {
      expect(result.code).toBe('FILE_NOT_FOUND');
    }
  });

  test('handles share dismissal', async () => {
    const { service, remove } = makeService('dismissed');
    const result = await service.shareDocument({ localFilePath: 'file:///protected/doc.jpg', mimeType: 'image/jpeg' });

    expect(result.status).toBe('success');
    if (result.status === 'success') {
      expect(result.action).toBe('dismissed');
    }
    expect(remove).toHaveBeenCalledTimes(1);
  });

  test('shares a real plain-text generated report and removes its temporary copy', async () => {
    const files = new Map<string, Uint8Array>([['file:///protected/report.txt', new Uint8Array([1, 2, 3])]]);
    const remove = jest.fn(async (path: string) => { files.delete(path); });
    const service = new NativeSharing({
      fileSystem: { exists: async (path) => files.has(path), size: async (path) => files.get(path)?.byteLength ?? null, copy: async (_source, destination) => { files.set(destination, new Uint8Array([1, 2, 3])); }, remove },
      share: { isAvailableAsync: async () => true, shareAsync: async () => 'shared' },
      createShareCopyPath: () => 'file:///share-copy/report.txt',
    });

    const result = await service.shareDocument({ localFilePath: 'file:///protected/report.txt', mimeType: 'text/plain' });

    expect(result.status).toBe('success');
    expect(remove).toHaveBeenCalledWith('file:///share-copy/report.txt');
  });
});

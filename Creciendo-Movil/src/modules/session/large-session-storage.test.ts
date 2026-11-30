import { InMemorySecureStoreAdapter } from '../platform/secure-key-value';
import { CreciendoLargeSessionStorage } from './large-session-storage';

describe('Encrypted Large Supabase Session Storage', () => {
  test('stores and retrieves small session tokens without chunking', async () => {
    const adapter = new InMemorySecureStoreAdapter();
    const storage = new CreciendoLargeSessionStorage({ secureStoreAdapter: adapter });

    await storage.setItem('sb-session', 'short_jwt');
    const result = await storage.getItem('sb-session');

    expect(result).toBe('short_jwt');
  });

  test('chunks and reconstructs session tokens exceeding chunk size limit', async () => {
    const adapter = new InMemorySecureStoreAdapter();
    // Use small chunk size (10 bytes) for testing chunking logic
    const storage = new CreciendoLargeSessionStorage({
      chunkSize: 10,
      secureStoreAdapter: adapter,
    });

    const largeToken = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'; // 36 chars => 4 chunks
    await storage.setItem('sb-session-large', largeToken);

    const countStr = await adapter.getItemAsync('sb-session-large_count');
    expect(countStr).toBe('4');

    const reconstructed = await storage.getItem('sb-session-large');
    expect(reconstructed).toBe(largeToken);
  });

  test('removes all chunks cleanly when removeItem is called', async () => {
    const adapter = new InMemorySecureStoreAdapter();
    const storage = new CreciendoLargeSessionStorage({
      chunkSize: 10,
      secureStoreAdapter: adapter,
    });

    const token = '1234567890ABCDEFGHIJ';
    await storage.setItem('sb-session-del', token);

    await storage.removeItem('sb-session-del');

    expect(await storage.getItem('sb-session-del')).toBeNull();
    expect(await adapter.getItemAsync('sb-session-del_count')).toBeNull();
  });

  test('returns null gracefully if a chunk is missing or corrupted', async () => {
    const adapter = new InMemorySecureStoreAdapter();
    const storage = new CreciendoLargeSessionStorage({
      chunkSize: 10,
      secureStoreAdapter: adapter,
    });

    await storage.setItem('sb-corrupt', '1234567890ABCDEFGHIJ');
    // Delete chunk 1 manually to simulate corruption
    await adapter.deleteItemAsync('sb-corrupt_chunk_1');

    const result = await storage.getItem('sb-corrupt');
    expect(result).toBeNull();
  });
});

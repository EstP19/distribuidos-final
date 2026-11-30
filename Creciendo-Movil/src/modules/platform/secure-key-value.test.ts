import { CreciendoSecureKeyValue, InMemorySecureStoreAdapter } from './secure-key-value';

describe('Secure Key-Value Boundary', () => {
  test('stores and reads secure items scoped by guardianId', async () => {
    const store = new CreciendoSecureKeyValue();

    const success = await store.setItem('guardian_100', 'auth_token', 'secret-jwt-token');
    expect(success).toBe(true);

    const retrieved = await store.getItem('guardian_100', 'auth_token');
    expect(retrieved).toBe('secret-jwt-token');
  });

  test('supports custom adapter injection', async () => {
    const adapter = new InMemorySecureStoreAdapter();
    const store = new CreciendoSecureKeyValue(adapter);

    await store.setItem('guardian_1', 'custom_key', 'custom_val');
    expect(await adapter.getItemAsync('creciendo.secure.guardian_1.custom_key')).toBe('custom_val');

    adapter.clearAll();
    expect(await store.getItem('guardian_1', 'custom_key')).toBeNull();
  });

  test('enforces guardian isolation between different guardians', async () => {
    const store = new CreciendoSecureKeyValue();

    await store.setItem('guardian_1', 'refresh_token', 'refresh_1');

    const guardian2Token = await store.getItem('guardian_2', 'refresh_token');
    expect(guardian2Token).toBeNull();
  });

  test('deletes secure item cleanly', async () => {
    const store = new CreciendoSecureKeyValue();

    await store.setItem('guardian_1', 'temp_secret', 'val');
    await store.deleteItem('guardian_1', 'temp_secret');

    const val = await store.getItem('guardian_1', 'temp_secret');
    expect(val).toBeNull();
  });

  test('returns false/null if guardianId is empty', async () => {
    const store = new CreciendoSecureKeyValue();
    expect(await store.setItem('', 'key', 'val')).toBe(false);
    expect(await store.getItem('', 'key')).toBeNull();
  });
});

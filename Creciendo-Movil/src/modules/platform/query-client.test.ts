import { CreciendoApiError } from './api-errors';
import { createChildQueryKey, createGuardianQueryKey } from './query-keys';
import { CreciendoQueryCache } from './query-client';

describe('TanStack Query Policy & Cache Manager', () => {
  test('stores and retrieves query data with key serialization', () => {
    const cache = new CreciendoQueryCache();
    const key = createGuardianQueryKey('g_123', 'profile');
    const profileData = { name: 'Maria' };

    cache.setQueryData(key, profileData);
    expect(cache.getQueryData(key)).toEqual(profileData);
  });

  test('does not retry on auth or scope mismatch errors', () => {
    const cache = new CreciendoQueryCache();

    const authError = new CreciendoApiError('UNAUTHORIZED', 'Session expired', 401);
    const scopeError = new CreciendoApiError('CHILD_SCOPE_MISMATCH', 'Scope mismatch', 409);
    const networkError = new CreciendoApiError('NETWORK_ERROR', 'Network failure', 0);

    expect(cache.shouldRetry(authError, 0)).toBe(false);
    expect(cache.shouldRetry(scopeError, 0)).toBe(false);
    expect(cache.shouldRetry(networkError, 0)).toBe(true);
    expect(cache.shouldRetry(networkError, 2)).toBe(false); // max retries reached
  });

  test('clears child scope cache cleanly without affecting other children', () => {
    const cache = new CreciendoQueryCache();
    const child1Key = createChildQueryKey(
      { guardianId: 'g_1', careSpaceId: 'cs_1', childId: 'c_1' },
      'growth'
    );
    const child2Key = createChildQueryKey(
      { guardianId: 'g_1', careSpaceId: 'cs_1', childId: 'c_2' },
      'growth'
    );

    cache.setQueryData(child1Key, { weight: 10 });
    cache.setQueryData(child2Key, { weight: 12 });

    expect(cache.size()).toBe(2);

    cache.clearChildScope('c_1');

    expect(cache.getQueryData(child1Key)).toBeUndefined();
    expect(cache.getQueryData(child2Key)).toEqual({ weight: 12 });
  });

  test('clearAll wipes entire query cache on logout', () => {
    const cache = new CreciendoQueryCache();
    const key = createGuardianQueryKey('g_1', 'settings');
    cache.setQueryData(key, { mode: 'dark' });

    cache.clearAll();
    expect(cache.size()).toBe(0);
  });
});

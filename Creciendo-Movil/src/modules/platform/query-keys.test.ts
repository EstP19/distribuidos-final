import { createChildQueryKey, createGuardianQueryKey, isChildQueryKey } from './query-keys';

describe('Guardian-CareSpace-Child Query Key Factory', () => {
  test('creates structured child query key with full scope context', () => {
    const scope = {
      guardianId: 'g_123',
      careSpaceId: 'cs_456',
      childId: 'c_789',
    };

    const key = createChildQueryKey(scope, 'growth', 'percentiles');

    expect(key).toEqual([
      'creciendo',
      'v1',
      'guardian:g_123',
      'space:cs_456',
      'child:c_789',
      'growth',
      'percentiles',
    ]);
  });

  test('validates mandatory scope fields and throws if missing', () => {
    expect(() =>
      createChildQueryKey({ guardianId: 'g_123', careSpaceId: '', childId: 'c_789' }, 'immunization')
    ).toThrow('Guardian ID, Care Space ID, and Child ID are mandatory');
  });

  test('creates guardian level query key', () => {
    const key = createGuardianQueryKey('g_123', 'profile');
    expect(key).toEqual(['creciendo', 'v1', 'guardian:g_123', 'profile']);
  });

  test('isChildQueryKey correctly identifies child-scoped query keys', () => {
    const validKey = createChildQueryKey(
      { guardianId: 'g_1', careSpaceId: 'cs_1', childId: 'c_1' },
      'medications'
    );
    const guardianKey = createGuardianQueryKey('g_1', 'settings');

    expect(isChildQueryKey(validKey)).toBe(true);
    expect(isChildQueryKey(guardianKey)).toBe(false);
    expect(isChildQueryKey(['invalid', 'key'])).toBe(false);
  });
});

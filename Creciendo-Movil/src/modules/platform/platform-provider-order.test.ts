import {
  CANONICAL_PROVIDER_ORDER,
  CreciendoPlatformProviderOrder,
  PlatformProviderName,
} from './platform-provider-order';

describe('Root Platform Provider Order', () => {
  test('returns exact canonical provider hierarchy', () => {
    const order = CreciendoPlatformProviderOrder.getCanonicalOrder();
    expect(order).toEqual([
      'PublicConfigProvider',
      'NetworkStateProvider',
      'QueryClientProvider',
      'CancellationRegistryProvider',
      'SessionPlaceholderProvider',
      'ActiveChildPlaceholderProvider',
    ]);
  });

  test('validates correct provider sequence', () => {
    const validOrder: PlatformProviderName[] = [...CANONICAL_PROVIDER_ORDER];
    expect(CreciendoPlatformProviderOrder.validateProviderOrder(validOrder)).toBe(true);
    expect(() => CreciendoPlatformProviderOrder.assertValidProviderOrder(validOrder)).not.toThrow();
  });

  test('rejects inverted or incomplete provider sequences', () => {
    const invertedOrder: PlatformProviderName[] = [
      'ActiveChildPlaceholderProvider',
      'SessionPlaceholderProvider',
      'CancellationRegistryProvider',
      'QueryClientProvider',
      'NetworkStateProvider',
      'PublicConfigProvider',
    ];

    expect(CreciendoPlatformProviderOrder.validateProviderOrder(invertedOrder)).toBe(false);
    expect(() => CreciendoPlatformProviderOrder.assertValidProviderOrder(invertedOrder)).toThrow(
      'Invalid provider hierarchy order'
    );
  });
});

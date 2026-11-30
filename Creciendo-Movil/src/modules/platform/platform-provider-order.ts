export type PlatformProviderName =
  | 'PublicConfigProvider'
  | 'NetworkStateProvider'
  | 'QueryClientProvider'
  | 'CancellationRegistryProvider'
  | 'SessionPlaceholderProvider'
  | 'ActiveChildPlaceholderProvider';

export const CANONICAL_PROVIDER_ORDER: readonly PlatformProviderName[] = [
  'PublicConfigProvider',
  'NetworkStateProvider',
  'QueryClientProvider',
  'CancellationRegistryProvider',
  'SessionPlaceholderProvider',
  'ActiveChildPlaceholderProvider',
] as const;

export class CreciendoPlatformProviderOrder {
  public static getCanonicalOrder(): readonly PlatformProviderName[] {
    return CANONICAL_PROVIDER_ORDER;
  }

  public static validateProviderOrder(providedOrder: PlatformProviderName[]): boolean {
    if (providedOrder.length !== CANONICAL_PROVIDER_ORDER.length) {
      return false;
    }

    for (let i = 0; i < CANONICAL_PROVIDER_ORDER.length; i++) {
      if (providedOrder[i] !== CANONICAL_PROVIDER_ORDER[i]) {
        return false;
      }
    }

    return true;
  }

  public static assertValidProviderOrder(providedOrder: PlatformProviderName[]): void {
    if (!this.validateProviderOrder(providedOrder)) {
      throw new Error(
        `[PlatformProviderOrder] Invalid provider hierarchy order.\nExpected: ${CANONICAL_PROVIDER_ORDER.join(
          ' -> '
        )}\nReceived: ${providedOrder.join(' -> ')}`
      );
    }
  }
}

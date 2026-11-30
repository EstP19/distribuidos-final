import { Platform } from 'react-native';

export interface AppleAuthCredential {
  identityToken: string;
  nonce?: string;
  fullName?: {
    givenName?: string | null;
    familyName?: string | null;
  };
  email?: string | null;
}

export type AppleAuthResult =
  | { type: 'success'; credential: AppleAuthCredential }
  | { type: 'cancelled' }
  | { type: 'unavailable'; reason: string }
  | { type: 'error'; message: string };

export interface AppleAuthNativeAdapter {
  isAvailableAsync: () => Promise<boolean>;
  performAuthAsync: () => Promise<AppleAuthCredential>;
}

export class CreciendoNativeAppleSignIn {
  private adapter?: AppleAuthNativeAdapter;

  constructor(adapter?: AppleAuthNativeAdapter) {
    this.adapter = adapter;
  }

  public async isPlatformAvailable(): Promise<boolean> {
    if (Platform.OS !== 'ios') {
      return false;
    }
    if (this.adapter) {
      return await this.adapter.isAvailableAsync();
    }
    return true;
  }

  public async signInWithApple(): Promise<AppleAuthResult> {
    const available = await this.isPlatformAvailable();
    if (!available) {
      return {
        type: 'unavailable',
        reason: 'Sign in with Apple is only supported on iOS devices.',
      };
    }

    try {
      if (this.adapter) {
        const credential = await this.adapter.performAuthAsync();
        return {
          type: 'success',
          credential,
        };
      }

      return {
        type: 'unavailable',
        reason: 'Native Apple authentication adapter not configured.',
      };
    } catch (err: any) {
      if (
        err.code === 'ERR_CANCELED' ||
        err.code === '1001' ||
        err.message?.toLowerCase().includes('cancel')
      ) {
        return { type: 'cancelled' };
      }
      return {
        type: 'error',
        message: err.message || 'Error executing Apple authentication.',
      };
    }
  }
}

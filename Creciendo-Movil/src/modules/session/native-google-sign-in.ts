export interface GoogleAuthCredential {
  idToken: string;
  accessToken?: string;
  user?: {
    email: string;
    givenName?: string | null;
    familyName?: string | null;
    photo?: string | null;
  };
}

export type GoogleAuthResult =
  | { type: 'success'; credential: GoogleAuthCredential }
  | { type: 'cancelled' }
  | { type: 'error'; message: string };

export interface GoogleAuthNativeAdapter {
  signInAsync: () => Promise<GoogleAuthCredential>;
}

export class CreciendoNativeGoogleSignIn {
  private adapter?: GoogleAuthNativeAdapter;

  constructor(adapter?: GoogleAuthNativeAdapter) {
    this.adapter = adapter;
  }

  public async signInWithGoogle(): Promise<GoogleAuthResult> {
    try {
      if (this.adapter) {
        const credential = await this.adapter.signInAsync();
        return {
          type: 'success',
          credential,
        };
      }

      return {
        type: 'error',
        message: 'Google Sign-In native adapter is not configured.',
      };
    } catch (err: any) {
      if (
        err.code === 'SIGN_IN_CANCELLED' ||
        err.code === '12501' ||
        err.message?.toLowerCase().includes('cancel')
      ) {
        return { type: 'cancelled' };
      }
      return {
        type: 'error',
        message: err.message || 'Error executing Google authentication.',
      };
    }
  }
}

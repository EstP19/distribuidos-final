import { CreciendoLargeSessionStorage } from './large-session-storage';

export interface SupabaseAuthClientConfig {
  storage?: CreciendoLargeSessionStorage;
  autoRefreshToken?: boolean;
  persistSession?: boolean;
  detectSessionInUrl?: boolean;
  flowType?: 'pkce' | 'implicit';
}

export const DEFAULT_AUTH_CLIENT_CONFIG: Required<SupabaseAuthClientConfig> = {
  storage: new CreciendoLargeSessionStorage(),
  autoRefreshToken: true,
  persistSession: true,
  detectSessionInUrl: false, // Native mobile apps use deep linking explicitly
  flowType: 'pkce',
};

export class CreciendoSupabaseAuthClient {
  private config: Required<SupabaseAuthClientConfig>;
  private appState: 'active' | 'background' | 'inactive' = 'active';
  private refreshListeners: Set<() => void> = new Set();

  constructor(configOverride: Partial<SupabaseAuthClientConfig> = {}) {
    this.config = {
      ...DEFAULT_AUTH_CLIENT_CONFIG,
      ...configOverride,
    };
  }

  public getConfig(): Required<SupabaseAuthClientConfig> {
    return this.config;
  }

  public handleAppStateChange(nextAppState: 'active' | 'background' | 'inactive'): void {
    const prevAppState = this.appState;
    this.appState = nextAppState;

    // Trigger auto refresh when app comes back to foreground
    if (prevAppState !== 'active' && nextAppState === 'active' && this.config.autoRefreshToken) {
      this.refreshListeners.forEach((listener) => {
        try {
          listener();
        } catch (err) {
          console.error('[SupabaseAuthClient] Refresh listener error:', err);
        }
      });
    }
  }

  public onForegroundTokenRefresh(listener: () => void): () => void {
    this.refreshListeners.add(listener);
    return () => {
      this.refreshListeners.delete(listener);
    };
  }
}

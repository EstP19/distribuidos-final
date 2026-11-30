import { CreciendoSupabaseAuthClient, DEFAULT_AUTH_CLIENT_CONFIG } from './supabase-auth-client';

describe('Supabase Auth Client Configuration Module', () => {
  test('uses canonical native PKCE configuration by default', () => {
    const authClient = new CreciendoSupabaseAuthClient();
    const config = authClient.getConfig();

    expect(config.flowType).toBe('pkce');
    expect(config.detectSessionInUrl).toBe(false);
    expect(config.autoRefreshToken).toBe(true);
    expect(config.persistSession).toBe(true);
    expect(DEFAULT_AUTH_CLIENT_CONFIG.flowType).toBe('pkce');
  });

  test('notifies refresh listeners when returning to foreground active state', () => {
    const authClient = new CreciendoSupabaseAuthClient();
    const refreshSpy = jest.fn();

    const unsubscribe = authClient.onForegroundTokenRefresh(refreshSpy);

    // App goes to background
    authClient.handleAppStateChange('background');
    expect(refreshSpy).not.toHaveBeenCalled();

    // App returns to foreground active state
    authClient.handleAppStateChange('active');
    expect(refreshSpy).toHaveBeenCalledTimes(1);

    unsubscribe();
  });

  test('allows config overrides', () => {
    const authClient = new CreciendoSupabaseAuthClient({ autoRefreshToken: false });
    expect(authClient.getConfig().autoRefreshToken).toBe(false);
  });
});

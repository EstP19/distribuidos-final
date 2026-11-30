import { getPublicConfig, validatePublicConfig } from './public-config';

describe('Public Config Validation Module', () => {
  test('validates valid EXPO_PUBLIC environment configuration', () => {
    const mockEnv = {
      EXPO_PUBLIC_SUPABASE_URL: 'https://test-project.supabase.co',
      EXPO_PUBLIC_SUPABASE_ANON_KEY: 'test-anon-key-123',
      EXPO_PUBLIC_AGENT_TRUJILLO_URL: 'https://api.agent-trujillo.com',
      EXPO_PUBLIC_APP_ENV: 'staging',
    };

    const result = validatePublicConfig(mockEnv);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.config.supabaseUrl).toBe('https://test-project.supabase.co');
      expect(result.config.supabaseAnonKey).toBe('test-anon-key-123');
      expect(result.config.agentTrujilloUrl).toBe('https://api.agent-trujillo.com');
      expect(result.config.environment).toBe('staging');
    }
  });

  test('detects and rejects invalid URL format', () => {
    const mockEnv = {
      EXPO_PUBLIC_SUPABASE_URL: 'not-a-valid-url',
    };

    const result = validatePublicConfig(mockEnv);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.type).toBe('INVALID_URL');
      expect(result.error.variableName).toBe('EXPO_PUBLIC_SUPABASE_URL');
    }
  });

  test('prohibits privileged service role keys in environment', () => {
    const mockEnv = {
      SUPABASE_SERVICE_ROLE_KEY: 'secret-service-role-key',
    };

    const result = validatePublicConfig(mockEnv);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.type).toBe('PRIVILEGED_KEY_DETECTED');
    }
  });

  test('getPublicConfig returns config when valid or throws on failure', () => {
    const config = getPublicConfig();
    expect(config.supabaseUrl).toBeDefined();
    expect(config.agentTrujilloUrl).toBeDefined();
  });

  test('retains EXPO_PUBLIC values when the native runtime has no process.env object', () => {
    const originalEnv = process.env;
    let readConfig: (() => ReturnType<typeof getPublicConfig>) | undefined;

    try {
      process.env = {
        NODE_ENV: 'test',
        EXPO_PUBLIC_SUPABASE_URL: 'https://bundled-project.supabase.co',
        EXPO_PUBLIC_SUPABASE_ANON_KEY: 'bundled-anon-key-123',
        EXPO_PUBLIC_AGENT_TRUJILLO_URL: 'http://10.0.2.2:3000',
        EXPO_PUBLIC_APP_ENV: 'development',
      } as NodeJS.ProcessEnv;
      jest.isolateModules(() => {
        const configModule = require('./public-config') as typeof import('./public-config');
        readConfig = configModule.getPublicConfig;
      });

      process.env = {} as NodeJS.ProcessEnv;
      expect(readConfig?.()).toEqual({
        supabaseUrl: 'https://bundled-project.supabase.co',
        supabaseAnonKey: 'bundled-anon-key-123',
        agentTrujilloUrl: 'http://10.0.2.2:3000',
        environment: 'development',
      });
    } finally {
      process.env = originalEnv;
    }
  });
});

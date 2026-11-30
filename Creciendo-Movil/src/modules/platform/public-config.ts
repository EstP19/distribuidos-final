export interface PublicConfig {
  supabaseUrl: string;
  supabaseAnonKey: string;
  agentTrujilloUrl: string;
  environment: 'development' | 'staging' | 'production' | 'test';
}

export type PublicConfigErrorType =
  | 'MISSING_VARIABLE'
  | 'INVALID_URL'
  | 'PRIVILEGED_KEY_DETECTED'
  | 'MALFORMED_CONFIG';

export interface PublicConfigError {
  type: PublicConfigErrorType;
  message: string;
  variableName?: string;
}

export type PublicConfigResult =
  | { success: true; config: PublicConfig }
  | { success: false; error: PublicConfigError };

const FORBIDDEN_PRIVILEGED_KEYS = [
  'SUPABASE_SERVICE_ROLE_KEY',
  'SERVICE_ROLE_KEY',
  'SECRET_KEY',
  'PRIVATE_KEY',
  'STRIPE_SECRET_KEY',
];

// Expo inlines statically referenced EXPO_PUBLIC variables into the native bundle.
// Reading a dynamically selected process.env object would leave no runtime config
// in a development build, where process.env is not available.
const bundledPublicEnv: Record<string, string | undefined> = {
  EXPO_PUBLIC_SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL,
  EXPO_PUBLIC_SUPABASE_ANON_KEY: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
  EXPO_PUBLIC_AGENT_TRUJILLO_URL: process.env.EXPO_PUBLIC_AGENT_TRUJILLO_URL,
  EXPO_PUBLIC_APP_ENV: process.env.EXPO_PUBLIC_APP_ENV,
};

export function validatePublicConfig(env: Record<string, string | undefined> = bundledPublicEnv): PublicConfigResult {
  // Check for privileged keys accidentally leaked into client env
  for (const key of FORBIDDEN_PRIVILEGED_KEYS) {
    if (env[key] || env[`EXPO_PUBLIC_${key}`]) {
      return {
        success: false,
        error: {
          type: 'PRIVILEGED_KEY_DETECTED',
          message: `Privileged key ${key} detected in client environment. Prohibited for security.`,
          variableName: key,
        },
      };
    }
  }

  const supabaseUrl = env.EXPO_PUBLIC_SUPABASE_URL || 'http://127.0.0.1:54321';
  const supabaseAnonKey = (env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'local-public-key-set-by-web-build').trim();
  const agentTrujilloUrl = env.EXPO_PUBLIC_AGENT_TRUJILLO_URL || 'http://127.0.0.1:8081';
  const environment = (env.EXPO_PUBLIC_APP_ENV as PublicConfig['environment']) || 'development';

  // URL format validation helper
  const isValidUrl = (urlStr: string): boolean => {
    try {
      const url = new URL(urlStr);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
      return false;
    }
  };

  if (!isValidUrl(supabaseUrl)) {
    return {
      success: false,
      error: {
        type: 'INVALID_URL',
        message: `Invalid URL format for EXPO_PUBLIC_SUPABASE_URL: ${supabaseUrl}`,
        variableName: 'EXPO_PUBLIC_SUPABASE_URL',
      },
    };
  }

  if (!isValidUrl(agentTrujilloUrl)) {
    return {
      success: false,
      error: {
        type: 'INVALID_URL',
        message: `Invalid URL format for EXPO_PUBLIC_AGENT_TRUJILLO_URL: ${agentTrujilloUrl}`,
        variableName: 'EXPO_PUBLIC_AGENT_TRUJILLO_URL',
      },
    };
  }

  return {
    success: true,
    config: {
      supabaseUrl,
      supabaseAnonKey,
      agentTrujilloUrl,
      environment,
    },
  };
}

export const getPublicConfig = (): PublicConfig => {
  const result = validatePublicConfig();
  if (!result.success) {
    throw new Error(`[PublicConfig] Validation failed: ${result.error.message}`);
  }
  return result.config;
};

import { Platform } from 'react-native';
import { z } from 'zod';

const configSchema = z.object({
  SUPABASE_URL: z.string().url(),
  SUPABASE_ANON_KEY: z.string().min(20),
  AGENT_TRUJILLO_URL: z.string().url().default('http://127.0.0.1:8081'),
  APP_ENV: z.enum(['development', 'staging', 'production']).default('development'),
});

const LOCAL_KEY_PLACEHOLDER =
  'local-public-key-set-by-web-build';

const rawEnv = {
  SUPABASE_URL: (process.env.EXPO_PUBLIC_SUPABASE_URL || 'http://127.0.0.1:54321').trim(),
  SUPABASE_ANON_KEY: (
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY &&
      (Platform.OS === 'web' || process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY.length > 40)
      ? process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
      : LOCAL_KEY_PLACEHOLDER
  ).trim(),
  AGENT_TRUJILLO_URL: (process.env.EXPO_PUBLIC_AGENT_TRUJILLO_URL || 'http://127.0.0.1:8081').trim(),
  APP_ENV: (process.env.EXPO_PUBLIC_APP_ENV || 'development').trim() as 'development' | 'staging' | 'production',
};

const parsed = configSchema.safeParse(rawEnv);

if (!parsed.success) {
  console.warn('⚠️ Advertencia en configuración de variables de entorno:', parsed.error.format());
}

export const AppConfig = parsed.success
  ? parsed.data
  : {
      SUPABASE_URL: rawEnv.SUPABASE_URL,
      SUPABASE_ANON_KEY: rawEnv.SUPABASE_ANON_KEY,
      AGENT_TRUJILLO_URL: rawEnv.AGENT_TRUJILLO_URL,
      APP_ENV: 'development' as const,
    };


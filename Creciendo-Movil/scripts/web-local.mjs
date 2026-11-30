import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const [command] = process.argv.slice(2);
const tunnel = command === 'tunnel';
const building = command === 'build' || tunnel;
const publicOrigin = tunnel ? new URL(process.env.CRECIENDO_TUNNEL_ORIGIN) : null;
if (publicOrigin && (publicOrigin.protocol !== 'https:' || publicOrigin.href !== publicOrigin.origin + '/')) throw new Error('El túnel requiere un origen HTTPS.');
if (command !== 'start' && !building) {
  throw new Error('Usa npm run web o npm run web:build.');
}

const supabaseUrl = new URL(process.env.EXPO_PUBLIC_SUPABASE_URL || 'http://127.0.0.1:54321');
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim();
if (supabaseUrl.origin !== 'http://127.0.0.1:54321' || supabaseUrl.href !== supabaseUrl.origin + '/') {
  throw new Error('Configura Supabase local en http://127.0.0.1:54321.');
}

function isPublicKey(value) {
  if (value?.startsWith('sb_publishable_') && value.length > 20) return true;
  try {
    const parts = value?.split('.');
    return parts?.length === 3 && JSON.parse(Buffer.from(parts[1], 'base64url')).role === 'anon';
  } catch {
    return false;
  }
}
if (!isPublicKey(key)) {
  throw new Error('Define EXPO_PUBLIC_SUPABASE_ANON_KEY con la clave publicable o anon de Supabase local.');
}

const expo = fileURLToPath(new URL('../node_modules/expo/bin/cli', import.meta.url));
if (!existsSync(expo)) throw new Error('Ejecuta npm ci primero.');
const args = building
  ? ['export', '--platform', 'web', ...(tunnel ? ['--output-dir', '.expo/tunnel-dist'] : [])]
  : ['start', '--web', '--localhost', '--port', '8081'];
const child = spawn(process.execPath, [expo, ...args], {
  env: {
    ...process.env,
    EXPO_NO_DOTENV: '1',
    EXPO_OFFLINE: '1',
    EXPO_PUBLIC_APP_ENV: 'development',
    EXPO_PUBLIC_SUPABASE_URL: publicOrigin ? publicOrigin.origin + '/supabase' : supabaseUrl.origin,
    EXPO_PUBLIC_LOCAL_DEMO_TUNNEL: tunnel ? '1' : '0',
    EXPO_PUBLIC_SUPABASE_ANON_KEY: key,
    EXPO_PUBLIC_AGENT_TRUJILLO_URL: publicOrigin?.origin ?? `http://127.0.0.1:${building ? 8081 : 3000}`,
  },
  stdio: 'inherit',
});
child.on('error', (error) => {
  console.error(error.message);
  process.exitCode = 1;
});
child.on('exit', (code) => {
  process.exitCode = code ?? 1;
});

import { createClient } from '@supabase/supabase-js';
import { Image } from 'expo-image';
import * as Crypto from 'expo-crypto';
import * as FileSystem from 'expo-file-system/legacy';
import { getSupabaseClient } from './supabase-client';
import { ChildAvatarResolver, type AvatarSession, type AvatarScope } from './child-avatar';
import { isBrowserObjectUrl, readBrowserObjectUrl } from '../documents/browser-file';

function scopedClient(session: AvatarSession) {
  return createClient(session.supabaseUrl, session.anonKey, {
    global: { headers: { Authorization: `Bearer ${session.accessToken}` } },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
async function readSession(): Promise<AvatarSession | null> {
  const client = getSupabaseClient();
  const session = typeof client.restoreSession === 'function' ? await client.restoreSession() : client.getSession();
  if (!session?.guardianId || !session.accessToken || client.getSession()?.guardianId !== session.guardianId) return null;
  return { guardianId: session.guardianId, accessToken: session.accessToken, supabaseUrl: client.getUrl(), anonKey: client.getAnonKey() };
}

let resolver: ChildAvatarResolver | undefined;
export function getChildAvatarResolver(): ChildAvatarResolver {
  if (resolver) return resolver;
  const value = new ChildAvatarResolver({
    getSession: readSession,
    getCurrentGuardian: () => getSupabaseClient().getSession()?.guardianId,
    transport: {
      async authorize(session, scope) {
        const result = await scopedClient(session).rpc('resolve_authorized_child_scope', { p_child_id: scope.childId, p_required_permissions: ['read'] });
        return !result.error && result.data?.length === 1 && result.data[0].child_id === scope.childId && result.data[0].care_space_id === scope.careSpaceId;
      },
      async list(session, prefix, search) {
        const { data, error } = await scopedClient(session).storage.from('avatars').list(prefix, { limit: 20, search, sortBy: { column: 'updated_at', order: 'desc' } });
        if (error) throw new Error('AVATAR_LIST_UNAVAILABLE');
        return (data ?? []).filter((entry) => entry.id).map((entry) => `${prefix}/${entry.name}`);
      },
      async sign(session, path, expiresInSeconds) {
        const { data, error } = await scopedClient(session).storage.from('avatars').createSignedUrl(path, expiresInSeconds);
        return !error ? data?.signedUrl ?? null : null;
      },
    },
  });
  resolver = value;
  const client = getSupabaseClient();
  let guardianId = client.getSession()?.guardianId;
  if (typeof client.onAuthStateChange === 'function') client.onAuthStateChange((event, session) => {
    if (event === 'SIGNED_OUT' || session?.guardianId !== guardianId) {
      value.clear();
      if (typeof Image.clearMemoryCache === 'function') void Image.clearMemoryCache().catch(() => {});
    }
    guardianId = session?.guardianId;
  });
  return value;
}

/** A confirmed picker action uploads one private object; it never deletes its predecessor. */
export async function uploadPrivateChildAvatar(fileUri: string, childId?: string): Promise<string | null> {
  const fromBrowser = isBrowserObjectUrl(fileUri);
  if (!childId || !/^[0-9a-f-]{36}$/iu.test(childId) || (!fromBrowser && !fileUri.startsWith('file://'))) return null;
  const session = await readSession();
  if (!session) return null;
  try {
    const authorized = await scopedClient(session).rpc('resolve_authorized_child_scope', { p_child_id: childId, p_required_permissions: ['manage_documents'] });
    if (authorized.error || authorized.data?.length !== 1 || authorized.data[0].child_id !== childId) return null;
    const careSpaceId = authorized.data[0].care_space_id;
    const scope: AvatarScope = { guardianId: session.guardianId, childId, careSpaceId };
    let browserFile: Blob | undefined;
    let ext = fileUri.split('?')[0].split('.').at(-1)?.toLowerCase();
    if (fromBrowser) {
      const file = await readBrowserObjectUrl(fileUri);
      if (!file) return null;
      browserFile = file;
      const photoTypes = new Map([['image/jpeg', 'jpg'], ['image/png', 'png'], ['image/webp', 'webp']]);
      ext = photoTypes.get(browserFile.type);
      if (!ext || browserFile.size <= 0 || browserFile.size > 5 * 1024 * 1024) return null;
    }
    const extension = ext && ['jpg', 'jpeg', 'png', 'webp'].includes(ext) ? ext : 'jpg';
    const contentType = extension === 'png' ? 'image/png' : extension === 'webp' ? 'image/webp' : 'image/jpeg';
    const path = `${session.guardianId}/${childId}/${Crypto.randomUUID()}.${extension}`;
    if (getSupabaseClient().getSession()?.guardianId !== session.guardianId) return null;
    if (browserFile) {
      const { error } = await scopedClient(session).storage.from('avatars').upload(path, browserFile, { contentType, upsert: false });
      if (error) return null;
    } else {
      const response = await FileSystem.uploadAsync(`${session.supabaseUrl}/storage/v1/object/avatars/${path}`, fileUri, {
        httpMethod: 'POST', uploadType: FileSystem.FileSystemUploadType.BINARY_CONTENT,
        headers: { apikey: session.anonKey, Authorization: `Bearer ${session.accessToken}`, 'Content-Type': contentType, 'x-upsert': 'false' },
      });
      if (response.status < 200 || response.status >= 300) return null;
    }
    if (getSupabaseClient().getSession()?.guardianId !== session.guardianId) return null;
    const avatars = getChildAvatarResolver();
    avatars.invalidate(scope);
    return (await avatars.resolve(scope, path))?.uri ?? null;
  } catch { return null; }
}

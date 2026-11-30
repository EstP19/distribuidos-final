import { performScopedRpc } from './scoped-command';
import { ChildProfileCommands, type ChildProfilePatch } from '../children/profile-client';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import * as Crypto from 'expo-crypto';
import * as FileSystem from 'expo-file-system/legacy';
import { makeRedirectUri } from 'expo-auth-session';
import { getPublicConfig, PublicConfig } from './public-config';
import { StorageService } from '../../services/storage';
import { supabase as supabaseJs } from '../../services/supabase';
import { requestAccountDeletion } from './account-deletion-client';

WebBrowser.maybeCompleteAuthSession();

export interface SupabaseSession {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  guardianId: string;
  email?: string;
}
export type AuthChangeEvent = 'SIGNED_IN' | 'SIGNED_OUT' | 'TOKEN_REFRESHED' | 'USER_UPDATED';

export type AuthStateCallback = (event: AuthChangeEvent, session: SupabaseSession | null) => void;

export interface ActiveChildData {
  childId: string;
  name: string;
  ageMonths?: number;
  birthDate: string;
  careSpaceName: string;
  careSpaceId: string;
  contextToken?: string;
  avatarUrl?: string;
}

let activeChildStore: ActiveChildData | null = null;
const activeChildScopeListeners = new Set<() => void>();

export function onActiveChildScopeChange(listener: () => void): () => void {
  activeChildScopeListeners.add(listener);
  return () => { activeChildScopeListeners.delete(listener); };
}

export function setActiveChild(child: ActiveChildData | null) {
  const scopeChanged = activeChildStore?.childId !== child?.childId || activeChildStore?.careSpaceId !== child?.careSpaceId;
  activeChildStore = child;
  if (scopeChanged) activeChildScopeListeners.forEach((listener) => { try { listener(); } catch {} });
  if (child) {
    StorageService.setItem('active_child', { ...child, avatarUrl: undefined }).catch(() => {});
  } else {
    StorageService.removeItem('active_child').catch(() => {});
  }
}

export function getActiveChild(): ActiveChildData | null {
  return activeChildStore;
}

export class CreciendoSupabaseClient {
  private config: PublicConfig;
  private currentSession: SupabaseSession | null = null;
  private refreshInFlight: Promise<SupabaseSession | null> | null = null;
  private authListeners: Set<AuthStateCallback> = new Set();
  private sessionRevision = 0;
  private restorationBlocked = false;

  constructor(configOverride?: PublicConfig) {
    this.config = configOverride || getPublicConfig();
  }

  public async restoreSession(): Promise<SupabaseSession | null> {
    if (this.restorationBlocked) return null;
    let revision = this.sessionRevision;
    const current = () => !this.restorationBlocked && revision === this.sessionRevision;
    if (!this.currentSession) {
      try {
        const saved = await StorageService.getItem<SupabaseSession>('supabase_session');
        if (!current()) return null;
        if (saved && saved.accessToken) {
          this.currentSession = saved;
        }
      } catch {}
    }
    if (!this.currentSession) {
      try {
        const { data } = await supabaseJs.auth.getSession();
        if (!current()) return null;
        if (data?.session) {
          const s = data.session;
          const jwtUserId = extractUserIdFromJWT(s.access_token);
          const guardianId = jwtUserId || s.user?.id || 'g-1';
          const email = s.user?.email || extractEmailFromJWT(s.access_token);
          const newSession: SupabaseSession = {
            accessToken: s.access_token,
            refreshToken: s.refresh_token,
            expiresAt: s.expires_at ? s.expires_at * 1000 : Date.now() + 3600 * 1000,
            guardianId,
            email: email || undefined,
          };
          this.setSession(newSession);
          revision = this.sessionRevision;
        }
      } catch {}
    }
    if (!activeChildStore) {
      try {
        const savedChild = await StorageService.getItem<ActiveChildData>('active_child');
        if (!current()) return null;
        if (savedChild) {
          activeChildStore = savedChild;
        }
      } catch {}
    }
    if (!current() || !this.currentSession) return null;

    if (this.currentSession.expiresAt && Date.now() > this.currentSession.expiresAt - 60000) {
      return await this.refreshSession();
    }
    return this.currentSession;
  }


  public async refreshSession(): Promise<SupabaseSession | null> {
    if(this.refreshInFlight)return this.refreshInFlight;
    if(!this.currentSession?.refreshToken)return null;
    const snapshot={...this.currentSession};
    const work=this.refreshSnapshot(snapshot);
    this.refreshInFlight=work.finally(()=>{this.refreshInFlight=null;});
    return this.refreshInFlight;
  }

  private async refreshSnapshot(snapshot:SupabaseSession):Promise<SupabaseSession|null>{
    const unchanged=()=>this.currentSession?.guardianId===snapshot.guardianId&&this.currentSession.refreshToken===snapshot.refreshToken;
    let sdkTimer:ReturnType<typeof setTimeout>|undefined;
    try{
      const result=await Promise.race([
        supabaseJs.auth.getSession(),
        new Promise<null>(resolve=>{sdkTimer=setTimeout(()=>resolve(null),12_000);}),
      ]);
      if(!unchanged())return null;
      if(!result||result.error)return null;
      const sdk=result.data.session;
      if(sdk&&sdk.user.id===snapshot.guardianId&&sdk.expires_at&&sdk.expires_at*1000>Date.now()+60_000){
        const refreshed={accessToken:sdk.access_token,refreshToken:sdk.refresh_token,expiresAt:sdk.expires_at*1000,guardianId:snapshot.guardianId,email:sdk.user.email??snapshot.email};
        this.setSession(refreshed);return refreshed;
      }
    }catch{return null;}finally{if(sdkTimer)clearTimeout(sdkTimer);}
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12_000);
    try {
      const response = await fetch(`${this.config.supabaseUrl}/auth/v1/token?grant_type=refresh_token`, {
        method: 'POST',
        signal:controller.signal,
        headers: {
          'apikey': this.config.supabaseAnonKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refresh_token: snapshot.refreshToken }),
      });
      if (response.ok) {
        const data = await response.json();
        if(!unchanged())return null;
        const jwtUserId = extractUserIdFromJWT(data.access_token);
        const guardianId = jwtUserId || data.user?.id || snapshot.guardianId;
        if(guardianId!==snapshot.guardianId||!data.access_token)return null;
        const newSession: SupabaseSession = {
          accessToken: data.access_token,
          refreshToken: data.refresh_token || snapshot.refreshToken,
          expiresAt: Date.now() + (data.expires_in || 3600) * 1000,
          guardianId,
          email: data.user?.email || snapshot.email,
        };
        this.setSession(newSession);
        return newSession;
      }
    } catch {}finally{clearTimeout(timer);}
    // A transport failure is not proof of logout. Protected callers receive
    // null and reauthorize; explicit sign-out still clears both session stores.
    return null;
  }

  public getUrl(): string {
    return this.config.supabaseUrl;
  }

  public getAnonKey(): string {
    return this.config.supabaseAnonKey;
  }

  public getAgentUrl(): string {
    return this.config.agentTrujilloUrl;
  }

  public getSession(): SupabaseSession | null {
    return this.currentSession;
  }

  public getActiveChild(): ActiveChildData | null {
    return getActiveChild();
  }

  public setSession(session: SupabaseSession | null): void {
    this.sessionRevision++;
    // A late storage/SDK read has no authority to undo an explicit logout.
    // A new, explicit login calls setSession with its new session to reopen it.
    this.restorationBlocked = session === null;
    this.currentSession = session;
    if (session) {
      StorageService.setItem('supabase_session', session).catch(() => {});
    } else {
      StorageService.removeItem('supabase_session').catch(() => {});
    }
    const event: AuthChangeEvent = session ? 'SIGNED_IN' : 'SIGNED_OUT';
    this.notifyAuthListeners(event, session);
  }

  public onAuthStateChange(callback: AuthStateCallback): () => void {
    this.authListeners.add(callback);
    return () => {
      this.authListeners.delete(callback);
    };
  }

  private notifyAuthListeners(event: AuthChangeEvent, session: SupabaseSession | null): void {
    this.authListeners.forEach((listener) => {
      try {
        listener(event, session);
      } catch (err) {
        console.error('[SupabaseClient] Error in auth listener:', err);
      }
    });
  }

  public async getSignedStorageUrl(bucket: string, path: string, expiresInSeconds = 360): Promise<string> {
    if (!this.currentSession) {
      throw new Error('[SupabaseClient] Authentication required for signed storage access.');
    }
    return `${this.config.supabaseUrl}/storage/v1/object/sign/${bucket}/${path}?token=${this.currentSession.accessToken}&expiresIn=${expiresInSeconds}`;
  }

  public clearSession(): void {
    this.setSession(null);
    setActiveChild(null);
    StorageService.removeItem('supabase_session').catch(() => {});
    StorageService.removeItem('active_child').catch(() => {});
    StorageService.removeItem('active_child_id').catch(() => {});
    try {
      void supabaseJs.auth.signOut();
    } catch {}
  }
}
let defaultInstance: CreciendoSupabaseClient | null = null;


export function getSupabaseClient(): CreciendoSupabaseClient {
  if (!defaultInstance) {
    defaultInstance = new CreciendoSupabaseClient();
  }
  return defaultInstance;
}

export function resetSupabaseClientInstance(): void {
  defaultInstance = null;
}

function safeBase64Decode(str: string): string {
  try {
    if (typeof atob === 'function') {
      return atob(str);
    }
  } catch {}
  try {
    if (typeof Buffer !== 'undefined') {
      return Buffer.from(str, 'base64').toString('utf-8');
    }
  } catch {}
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
  let output = '';
  str = String(str).replace(/=+$/, '');
  for (
    let bc = 0, bs: any, buffer: any, idx = 0;
    (buffer = str.charAt(idx++));
    ~buffer && ((bs = bc % 4 ? bs * 64 + buffer : buffer), bc++ % 4)
      ? (output += String.fromCharCode(255 & (bs >> ((-2 * bc) & 6))))
      : 0
  ) {
    buffer = chars.indexOf(buffer);
  }
  return output;
}

function extractUserIdFromJWT(token?: string): string | null {
  if (!token) return null;
  try {
    const parts = token.split('.');
    if (parts.length === 3) {
      const payloadBase64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const payloadJson = safeBase64Decode(payloadBase64);
      const decoded = JSON.parse(payloadJson);
      if (decoded?.sub && typeof decoded.sub === 'string' && decoded.sub.includes('-')) {
        return decoded.sub;
      }
    }
  } catch {}
  return null;
}

function extractEmailFromJWT(token?: string): string | null {
  if (!token) return null;
  try {
    const parts = token.split('.');
    if (parts.length === 3) {
      const payloadBase64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const payloadJson = safeBase64Decode(payloadBase64);
      const decoded = JSON.parse(payloadJson);
      if (decoded?.email && typeof decoded.email === 'string') {
        return decoded.email;
      }
    }
  } catch {}
  return null;
}


export async function ensureGuardianProfileInSupabase(userId: string, accessToken: string, displayName?: string): Promise<void> {
  const client = getSupabaseClient();
  const url = client.getUrl();
  const anonKey = client.getAnonKey();

  try {
    const headers: Record<string, string> = {
      'apikey': anonKey,
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      'Prefer': 'resolution=merge-duplicates',
    };

    await fetch(`${url}/rest/v1/guardian_profiles`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        user_id: userId,
        display_name: displayName || 'Tutor Principal',
        locale: 'es-CO',
        time_zone: 'America/Bogota',
        updated_at: new Date().toISOString(),
      }),
    }).catch(() => null);
  } catch {}
}

export async function signInWithSupabase(email: string, pass: string): Promise<{ success: boolean; error?: string }> {
  const client = getSupabaseClient();
  const url = client.getUrl();
  const anonKey = client.getAnonKey();

  try {
    const response = await fetch(`${url}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: {
        'apikey': anonKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password: pass }),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error_description || data.msg || data.message || 'Usuario o contraseña incorrectos.',
      };
    }

    const jwtUserId = extractUserIdFromJWT(data.access_token);
    const guardianId = jwtUserId || data.user?.id || 'g-1';

    const session: SupabaseSession = {
      accessToken: data.access_token,
      refreshToken: data.refresh_token,
      expiresAt: Date.now() + (data.expires_in || 3600) * 1000,
      guardianId,
      email,
    };

    setActiveChild(null);
    const tunnelDemo = process.env.EXPO_PUBLIC_LOCAL_DEMO_TUNNEL === '1';
    if (!tunnelDemo) client.setSession(session);

    if (data.access_token && data.refresh_token) {
      try {
        await supabaseJs.auth.setSession({
          access_token: data.access_token,
          refresh_token: data.refresh_token,
        });
      } catch {}
    }
    if (tunnelDemo) client.setSession(session);

    if (jwtUserId) {
      await ensureGuardianProfileInSupabase(jwtUserId, data.access_token);
    }

    return { success: true };

  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Error de conexión con Supabase.',
    };
  }
}

export async function signUpWithSupabase(
  email: string,
  pass: string,
  fullName?: string
): Promise<{ success: boolean; error?: string }> {
  const client = getSupabaseClient();
  const url = client.getUrl();
  const anonKey = client.getAnonKey();

  try {
    const payload: Record<string, any> = {
      email,
      password: pass,
    };
    if (fullName) {
      payload.data = { full_name: fullName };
    }

    const response = await fetch(`${url}/auth/v1/signup`, {
      method: 'POST',
      headers: {
        'apikey': anonKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: data.error_description || data.msg || data.message || 'Error al registrar la cuenta en Supabase.',
      };
    }

    if (data.access_token) {
      const jwtUserId = extractUserIdFromJWT(data.access_token);
      const guardianId = jwtUserId || data.user?.id || 'g-1';

      const session: SupabaseSession = {
        accessToken: data.access_token,
        refreshToken: data.refresh_token,
        expiresAt: Date.now() + (data.expires_in || 3600) * 1000,
        guardianId,
        email,
      };
      client.setSession(session);

      if (data.access_token && data.refresh_token) {
        try {
          await supabaseJs.auth.setSession({
            access_token: data.access_token,
            refresh_token: data.refresh_token,
          });
        } catch {}
      }

      if (jwtUserId) {
        await ensureGuardianProfileInSupabase(jwtUserId, data.access_token, fullName);
      }
    }

    return { success: true };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Error de conexión con Supabase.',
    };
  }
}

export type CheckChildrenResult = 'HAS_CHILDREN' | 'NO_CHILDREN' | 'UNAUTHORIZED';

export async function checkGuardianHasChildrenInSupabase(): Promise<CheckChildrenResult> {
  const client = getSupabaseClient();
  const url = client.getUrl();
  const anonKey = client.getAnonKey();
  let session = client.getSession();

  if (!session?.accessToken || !session?.guardianId) {
    session = await client.restoreSession();
  }

  if (!session?.accessToken || !session?.guardianId) {
    if (!client.getSession()) setActiveChild(null);
    return 'UNAUTHORIZED';
  }

  const owner = session.guardianId;
  const isCurrent = () => client.getSession()?.guardianId === owner;
  if (!isCurrent()) return 'UNAUTHORIZED';

  // Retry up to 3 times in case of clock skew or token refresh
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      if (!isCurrent()) return 'UNAUTHORIZED';
      const response = await fetch(
        `${url}/rest/v1/children?created_by=eq.${session.guardianId}&status=eq.active&select=id,given_names,date_of_birth,sex_for_growth,care_space_id,birth_weight_grams&order=created_at.desc&limit=5`,
        {
          method: 'GET',
          headers: {
            'apikey': anonKey,
            'Authorization': `Bearer ${session.accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!isCurrent()) return 'UNAUTHORIZED';

      if (response.ok) {
        const children = await response.json();
        if (!isCurrent()) return 'UNAUTHORIZED';
        if (Array.isArray(children) && children.length > 0) {
          const c = children[0];
          const birthDateStr = c.date_of_birth || c.birth_date || '2026-01-01';
          const birth = new Date(birthDateStr);
          const now = new Date();
          const ageMonths = Math.max(0, (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth()));



          setActiveChild({
            childId: c.id,
            name: c.given_names || 'Mi Hijo(a)',
            ageMonths: ageMonths || 12,
            birthDate: birthDateStr,
            careSpaceName: 'Espacio Familiar',
            careSpaceId: c.care_space_id,

          });
          return 'HAS_CHILDREN';
        } else {
          setActiveChild(null);
          void StorageService.removeItem('active_child');
          void StorageService.removeItem('active_child_id');
          void StorageService.removeItem('onboarding_draft');
          return 'NO_CHILDREN';
        }
      } else {
        const errTxt = await response.text().catch(() => '');
        if (!isCurrent()) return 'UNAUTHORIZED';

        if (response.status === 401 || errTxt.includes('JWT expired') || errTxt.includes('PGRST303')) {

          const refreshed = await client.refreshSession();
          if (!isCurrent()) return 'UNAUTHORIZED';
          if (refreshed?.accessToken) {
            session = refreshed;
            continue;
          }
          client.clearSession();
          return 'UNAUTHORIZED';
        }

        if (attempt < 3) {
          await new Promise((resolve) => setTimeout(resolve, 600));
          continue;
        }
        setActiveChild(null);
        return 'UNAUTHORIZED';
      }
    } catch {
      if (!isCurrent()) return 'UNAUTHORIZED';
      if (attempt < 3) {
        await new Promise((resolve) => setTimeout(resolve, 500));
        continue;
      }
      setActiveChild(null);
      return 'UNAUTHORIZED';
    }
  }

  return 'UNAUTHORIZED';
}

export async function fetchGuardianChildrenDirectlyFromSupabase(): Promise<any[]> {
  const client = getSupabaseClient();
  const session = client.getSession();
  const url = client.getUrl();
  const anonKey = client.getAnonKey();

  try {
    const resp = await fetch(
      `${url}/rest/v1/children?status=eq.active&select=id,given_names,date_of_birth,sex_for_growth,care_space_id,birth_weight_grams&order=created_at.desc`,
      {
        headers: {
          apikey: anonKey,
          Authorization: `Bearer ${session?.accessToken || anonKey}`,
        },
      }
    );
    if (resp.ok) {
      const dbChildren = await resp.json();
      if (Array.isArray(dbChildren)) {
        return dbChildren;
      }
    }
  } catch {}
  return [];
}

export function extractAvatarStoragePath(avatarUrl?: string | null): string | null {
  if (!avatarUrl) return null;
  const marker = '/storage/v1/object/public/avatars/';
  if (avatarUrl.includes(marker)) {
    return avatarUrl.split(marker)[1]?.split('?')[0] || null;
  }
  const signMarker = '/storage/v1/object/sign/avatars/';
  if (avatarUrl.includes(signMarker)) {
    return avatarUrl.split(signMarker)[1]?.split('?')[0] || null;
  }
  if (!avatarUrl.startsWith('http://') && !avatarUrl.startsWith('https://') && !avatarUrl.startsWith('file://') && avatarUrl.includes('/')) {
    return avatarUrl;
  }
  return null;
}

export async function deleteAvatarFromSupabaseStorage(avatarUrlOrPath?: string | null): Promise<boolean> {
  if (!avatarUrlOrPath) return false;
  const client = getSupabaseClient();
  let session = client.getSession();
  if (!session?.accessToken) {
    session = await client.restoreSession();
  }
  const url = client.getUrl();
  const anonKey = client.getAnonKey();

  // Limpiar copia en caché local si es file://
  if (Platform.OS !== 'web' && FileSystem.documentDirectory && avatarUrlOrPath.startsWith('file://')) {
    await FileSystem.deleteAsync(avatarUrlOrPath, { idempotent: true }).catch(() => {});
  }

  const storagePath = extractAvatarStoragePath(avatarUrlOrPath);
  if (!storagePath || !session?.accessToken) {
    return false;
  }

  try {
    try {
      await supabaseJs.storage.from('avatars').remove([storagePath]);
    } catch {}

    const resp = await fetch(`${url}/storage/v1/object/avatars/${storagePath}`, {
      method: 'DELETE',
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${session.accessToken}`,
      },
    });

    if (!resp.ok) {
      await fetch(`${url}/storage/v1/object/avatars`, {
        method: 'DELETE',
        headers: {
          apikey: anonKey,
          Authorization: `Bearer ${session.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prefixes: [storagePath] }),
      }).catch(() => null);
    }

    console.log('🗑️ [deleteAvatarFromSupabaseStorage] Avatar eliminado de storage:', storagePath);
    return true;
  } catch (err) {
    console.warn('[deleteAvatarFromSupabaseStorage] Error eliminando avatar:', err);
    return false;
  }
}

export async function deleteChildFromSupabase(childId: string): Promise<boolean> {
  try {
    const session = await getSupabaseClient().restoreSession();
    if (!session) return false;
    await profileCommands.remove(childId);
    if (getSupabaseClient().getSession()?.guardianId !== session.guardianId) return false;
    for (const prefix of ['child_profile_', 'avatar_child_', 'vax_cache_', 'growth_cache_', 'checkups_', 'milestones_', 'immunization_']) {
      await StorageService.removeItem(prefix + childId).catch(() => undefined);
    }
    if (getActiveChild()?.childId === childId) setActiveChild(null);
    return true;
  } catch { return false; }
}

let pendingAccountDeletion: { guardianId: string; key: string } | null = null;
export async function deleteUserAccountAndAllData(): Promise<{ success: boolean; error?: string; status?: 'queued' }> {
  const client = getSupabaseClient();
  const owner = client.getSession()?.guardianId;
  const session = await client.restoreSession();
  if (!owner || !session?.accessToken || session.guardianId !== owner || client.getSession()?.guardianId !== owner) {
    return { success: false, error: 'No se pudo verificar tu sesión para solicitar la eliminación.' };
  }
  if (pendingAccountDeletion?.guardianId !== owner) pendingAccountDeletion = { guardianId: owner, key: `delete-account-${Crypto.randomUUID()}` };
  try {
    await requestAccountDeletion({ accessToken: session.accessToken, idempotencyKey: pendingAccountDeletion.key });
    if (client.getSession()?.guardianId !== owner) return { success: false, error: 'La sesión cambió durante la solicitud.' };
  } catch {
    return { success: false, error: 'No pudimos confirmar la solicitud de eliminación. Reintenta para comprobarla.' };
  }
  // Only a confirmed server receipt permits local cleanup. No direct table-delete fallback.
  const isOwner = () => client.getSession()?.guardianId === owner;
  try {
    const notifications = await import('expo-notifications');
    if (!isOwner()) return { success: false, error: 'La sesión cambió durante la solicitud.' };
    await notifications.cancelAllScheduledNotificationsAsync();
  } catch {}
  if (!isOwner()) return { success: false, error: 'La sesión cambió durante la solicitud.' };
  await StorageService.clear(isOwner).catch(() => {});
  if (!isOwner()) return { success: false, error: 'La sesión cambió durante la solicitud.' };
  setActiveChild(null);
  client.setSession(null);
  await supabaseJs.auth.signOut({ scope: 'local' }).catch(() => {});
  if (pendingAccountDeletion?.guardianId === owner) pendingAccountDeletion = null;
  return { success: true, status: 'queued' };
}

export async function uploadChildAvatarToSupabase(fileUri: string, childId?: string): Promise<string | null> {
  const { uploadPrivateChildAvatar } = await import('./child-avatar-runtime');
  return uploadPrivateChildAvatar(fileUri, childId);
}

export async function updateChildProfileInSupabase(
 childId: string,
 updates: ChildProfilePatch & {avatarUrl?: string}
): Promise<{success: boolean; error?: string}> {
 try {
  const session = await getSupabaseClient().restoreSession();
  if (!session) return {success:false,error:'No hay sesión activa.'};
  const {avatarUrl: _avatar, ...patch} = updates;
  if (Object.values(patch).some(value => value !== undefined)) await profileCommands.save(childId,patch);
  if (getSupabaseClient().getSession()?.guardianId !== session.guardianId) throw Error('La sesión cambió. Abre de nuevo el perfil.');
  const current = await StorageService.getItem<Record<string,unknown>>('child_profile_'+childId).catch(()=>null);
  if (getSupabaseClient().getSession()?.guardianId !== session.guardianId) throw Error('La sesión cambió. Abre de nuevo el perfil.');
  await StorageService.setItem('child_profile_'+childId,{...current,...Object.fromEntries(Object.entries(patch).filter(([,value])=>value!==undefined)),avatarUrl:undefined}).catch(()=>undefined);
  if(getSupabaseClient().getSession()?.guardianId!==session.guardianId){await StorageService.removeItem('child_profile_'+childId).catch(()=>undefined);throw Error('La sesión cambió. Abre de nuevo el perfil.');}
  const child=getActiveChild();
  if(child?.childId===childId && updates.name) setActiveChild({...child,name:updates.name});
  return {success:true};
 } catch(error) {return {success:false,error:error instanceof Error?error.message:'No se pudieron guardar los cambios del perfil.'};}
}

export async function requestPasswordResetInSupabase(email: string): Promise<{ success: boolean; error?: string }> {
  const client = getSupabaseClient();
  const url = client.getUrl();
  const anonKey = client.getAnonKey();

  try {
    const response = await fetch(`${url}/auth/v1/recover`, {
      method: 'POST',
      headers: {
        'apikey': anonKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return {
        success: false,
        error: data.error_description || data.msg || data.message || 'Error al solicitar restablecimiento de contraseña.',
      };
    }

    return { success: true };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Error de conexión con Supabase.',
    };
  }
}

export async function sendMagicLinkInSupabase(email: string): Promise<{ success: boolean; error?: string }> {
  const client = getSupabaseClient();
  const url = client.getUrl();
  const anonKey = client.getAnonKey();

  try {
    const response = await fetch(`${url}/auth/v1/otp`, {
      method: 'POST',
      headers: {
        'apikey': anonKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        create_user: true,
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return {
        success: false,
        error: data.error_description || data.msg || data.message || 'Error al enviar enlace mágico.',
      };
    }

    return { success: true };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Error de conexión con Supabase.',
    };
  }
}

export async function verifyOtpInSupabase(
  email: string,
  token: string,
  type: 'signup' | 'recovery' | 'magiclink' | 'email' = 'email'
): Promise<{ success: boolean; error?: string }> {
  const client = getSupabaseClient();
  const url = client.getUrl();
  const anonKey = client.getAnonKey();

  try {
    const response = await fetch(`${url}/auth/v1/verify`, {
      method: 'POST',
      headers: {
        'apikey': anonKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        token,
        type,
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return {
        success: false,
        error: data.error_description || data.msg || data.message || 'Código de verificación inválido o expirado.',
      };
    }

    if (data.access_token) {
      const jwtUserId = extractUserIdFromJWT(data.access_token);
      const guardianId = jwtUserId || data.user?.id || 'g-1';

      const session: SupabaseSession = {
        accessToken: data.access_token,
        refreshToken: data.refresh_token,
        expiresAt: Date.now() + (data.expires_in || 3600) * 1000,
        guardianId,
        email,
      };
      client.setSession(session);

      if (jwtUserId) {
        await ensureGuardianProfileInSupabase(jwtUserId, data.access_token);
      }
    }

    return { success: true };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Error de conexión con Supabase.',
    };
  }
}

export async function resendOtpInSupabase(
  email: string,
  type: 'signup' | 'email_change' | 'sms' = 'signup'
): Promise<{ success: boolean; error?: string }> {
  const client = getSupabaseClient();
  const url = client.getUrl();
  const anonKey = client.getAnonKey();

  try {
    const response = await fetch(`${url}/auth/v1/resend`, {
      method: 'POST',
      headers: {
        'apikey': anonKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        type,
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return {
        success: false,
        error: data.error_description || data.msg || data.message || 'Error al reenviar código.',
      };
    }

    return { success: true };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Error de conexión con Supabase.',
    };
  }
}

export async function updatePasswordInSupabase(newPassword: string): Promise<{ success: boolean; error?: string }> {
  const client = getSupabaseClient();
  const url = client.getUrl();
  const anonKey = client.getAnonKey();
  const session = client.getSession();

  if (!session?.accessToken) {
    return {
      success: false,
      error: 'Sesión no válida o expirada. Solicita un nuevo enlace.',
    };
  }

  try {
    const response = await fetch(`${url}/auth/v1/user`, {
      method: 'PUT',
      headers: {
        'apikey': anonKey,
        'Authorization': `Bearer ${session.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ password: newPassword }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return {
        success: false,
        error: data.error_description || data.msg || data.message || 'Error al actualizar la contraseña.',
      };
    }

    return { success: true };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Error de conexión con Supabase.',
    };
  }
}

function extractParamsFromAuthUrl(url: string): Record<string, string> {
  const params: Record<string, string> = {};
  if (!url) return params;

  const queryPart = url.includes('?') ? url.split('?')[1].split('#')[0] : '';
  const hashPart = url.includes('#') ? url.split('#')[1] : '';

  const pairs = [queryPart, hashPart].filter(Boolean).join('&').split('&');
  for (const pair of pairs) {
    const eqIdx = pair.indexOf('=');
    if (eqIdx !== -1) {
      const rawKey = pair.substring(0, eqIdx);
      const rawValue = pair.substring(eqIdx + 1);
      try {
        params[decodeURIComponent(rawKey)] = decodeURIComponent(rawValue || '');
      } catch {
        params[rawKey] = rawValue || '';
      }
    }
  }
  return params;
}

export async function signOutFromSupabase(): Promise<void> {
  const client = getSupabaseClient();
  client.clearSession();
  try {
    await supabaseJs.auth.signOut({ scope: 'local' });
  } catch {}
  try {
    const allKeys = await AsyncStorage.getAllKeys();
    const authKeys = allKeys.filter(
      (k) =>
        k.startsWith('@creciendo:') ||
        k.startsWith('sb-') ||
        k.includes('auth') ||
        k.includes('session') ||
        k.includes('active_child')
    );
    if (authKeys.length > 0) {
      await AsyncStorage.multiRemove(authKeys);
    }
  } catch {}
}

export async function handleAuthCallbackUrl(url: string): Promise<boolean> {
  if (!url) {
    console.warn('⚠️ [AUTH CALLBACK] URL vacía recibida.');
    return false;
  }
  const client = getSupabaseClient();
  const params = extractParamsFromAuthUrl(url);
  const accessToken = params['access_token'];
  const refreshToken = params['refresh_token'];
  const code = params['code'];
  const errorParam = params['error'] || params['error_description'];

  if (errorParam) {
    console.error('❌ [AUTH CALLBACK ERROR EN URL]:', errorParam);
    return false;
  }

  if (code) {
    try {
      console.log('🔄 [AUTH CALLBACK] Intercambiando código por sesión en Supabase...');
      const { data: sessionData, error } = await supabaseJs.auth.exchangeCodeForSession(code);
      if (error) {
        console.warn('⚠️ [AUTH CALLBACK] exchangeCodeForSession error:', error.message);
      }
      if (sessionData?.session) {
        const s = sessionData.session;
        const jwtUserId = extractUserIdFromJWT(s.access_token);
        const guardianId = jwtUserId || s.user?.id || 'g-1';
        const email = s.user?.email || extractEmailFromJWT(s.access_token);
        const newSession: SupabaseSession = {
          accessToken: s.access_token,
          refreshToken: s.refresh_token,
          expiresAt: s.expires_at ? s.expires_at * 1000 : Date.now() + 3600 * 1000,
          guardianId,
          email: email || undefined,
        };
        client.setSession(newSession);
        if (jwtUserId) {
          await ensureGuardianProfileInSupabase(jwtUserId, s.access_token);
        }

        return true;
      }
    } catch (err: any) {
      console.error('❌ [AUTH CALLBACK] Excepción intercambiando código:', err?.message);
    }
  }

  if (accessToken && refreshToken) {
    try {
      console.log('🔄 [AUTH CALLBACK] Guardando sesión desde Access Token y Refresh Token...');
      const { data: sessionData, error } = await supabaseJs.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });
      if (error) {
        console.warn('⚠️ [AUTH CALLBACK] setSession advertencia:', error.message);
      }
      if (Platform.OS === 'web' && (error || !sessionData?.session)) return false;
      const user = sessionData?.user || sessionData?.session?.user;
      const jwtUserId = extractUserIdFromJWT(accessToken);
      const guardianId = jwtUserId || user?.id || 'g-1';
      const email = user?.email || extractEmailFromJWT(accessToken);

      const newSession: SupabaseSession = {
        accessToken,
        refreshToken,
        expiresAt: Date.now() + 3600 * 1000,
        guardianId,
        email: email || undefined,
      };
      client.setSession(newSession);
      if (jwtUserId) {
        await ensureGuardianProfileInSupabase(jwtUserId, accessToken);
      }

      return true;
    } catch (err: any) {
      console.error('❌ [AUTH CALLBACK] Excepción guardando tokens:', err?.message);
    }
  }

  console.warn('⚠️ [AUTH CALLBACK] No se encontraron tokens válidos en la URL proporcionada.');
  return false;
}

export async function signInWithGoogleInSupabase(): Promise<{ success: boolean; cancelled?: boolean; error?: string }> {
  const client = getSupabaseClient();
  try {
    await StorageService.setItem('oauth_in_progress', 'true');
    const redirectUrl = Linking.createURL('auth/callback');
    console.log('🔗 [signInWithGoogleInSupabase] Redirect URL generado dinámicamente:', redirectUrl);

    if (Platform.OS === 'web') {
      const { error } = await supabaseJs.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: typeof window !== 'undefined' ? new URL('/auth/callback', window.location.origin).href : redirectUrl,
        },
      });
      if (error) {
        await StorageService.removeItem('oauth_in_progress');
        return { success: false, error: error.message };
      }
      return { success: true };
    }

    let resolvedUrl: string | null = null;
    let resolveUrlPromise: (url: string | null) => void = () => {};
    const urlPromise = new Promise<string | null>((resolve) => {
      resolveUrlPromise = resolve;
    });

    const urlListener = Linking.addEventListener('url', (event) => {
      console.log('[signInWithGoogleInSupabase] Linking event received URL:', event.url);
      if (event.url && (event.url.includes('access_token') || event.url.includes('code') || event.url.includes('error='))) {
        resolvedUrl = event.url;
        try {
          WebBrowser.dismissAuthSession();
        } catch {}
        resolveUrlPromise(event.url);
      }
    });

    const { data, error } = await supabaseJs.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectUrl,
        skipBrowserRedirect: true,
        queryParams: {
          prompt: 'select_account',
        },
      },
    });

    if (error) {
      urlListener.remove();
      await StorageService.removeItem('oauth_in_progress');
      return { success: false, error: error.message };
    }

    if (!data?.url) {
      urlListener.remove();
      await StorageService.removeItem('oauth_in_progress');
      return { success: false, error: 'No se pudo generar la URL de autenticación con Google.' };
    }

    console.log('[signInWithGoogleInSupabase] Opening WebBrowser with data.url:', data.url);
    const browserResultPromise = WebBrowser.openAuthSessionAsync(data.url, redirectUrl);

    const raceResult = await Promise.race([
      browserResultPromise,
      urlPromise.then((u) => (u ? { type: 'success' as const, url: u } : null)),
    ]);

    console.log('📱 [AUTH RACE RESULT]:', JSON.stringify(raceResult));

    let finalUrl: string | null =
      raceResult && 'url' in raceResult && raceResult.url ? raceResult.url : resolvedUrl;

    if (!finalUrl || (!finalUrl.includes('access_token') && !finalUrl.includes('code'))) {
      console.log('⏳ [AUTH WAITING] Esperando si llega el deep link en los próximos segundos...');
      const fallbackUrl = await Promise.race([
        urlPromise,
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 3000)),
      ]);
      if (fallbackUrl) finalUrl = fallbackUrl;
    }

    urlListener.remove();

    console.log('🎯 [AUTH FINAL URL RESOLVED]:', finalUrl || 'NINGUNA');

    if (finalUrl && (finalUrl.includes('access_token') || finalUrl.includes('code'))) {
      console.log('🚀 [AUTH INICIANDO PARSEO DE TOKEN]:', finalUrl);
      const handled = await handleAuthCallbackUrl(finalUrl);
      if (handled) {
        await StorageService.removeItem('oauth_in_progress');
        return { success: true };
      }
    }

    const { data: curSession } = await supabaseJs.auth.getSession();
    if (curSession?.session) {
      const s = curSession.session;
      const jwtUserId = extractUserIdFromJWT(s.access_token);
      const guardianId = jwtUserId || s.user?.id || 'g-1';
      const newSession: SupabaseSession = {
        accessToken: s.access_token,
        refreshToken: s.refresh_token,
        expiresAt: s.expires_at ? s.expires_at * 1000 : Date.now() + 3600 * 1000,
        guardianId,
        email: s.user?.email,
      };
      client.setSession(newSession);
      if (jwtUserId) {
        await ensureGuardianProfileInSupabase(jwtUserId, s.access_token);
      }
      await StorageService.removeItem('oauth_in_progress');
      return { success: true };
    }

    await StorageService.removeItem('oauth_in_progress');
    if (raceResult && 'type' in raceResult && raceResult.type === 'cancel') {
      return { success: false, cancelled: true };
    }

    return { success: false, error: 'No se pudo completar la sesión con Google.' };
  } catch (err: any) {
    await StorageService.removeItem('oauth_in_progress').catch(() => {});
    return {
      success: false,
      error: err.message || 'Error durante la autenticación con Google.',
    };
  }
}

export async function signInWithAppleIdTokenInSupabase(
  idToken: string,
  nonce?: string,
  fullName?: string
): Promise<{ success: boolean; error?: string }> {
  const client = getSupabaseClient();
  try {
    const { data, error } = await supabaseJs.auth.signInWithIdToken({
      provider: 'apple',
      token: idToken,
      nonce,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    if (data?.session) {
      const s = data.session;
      const jwtUserId = extractUserIdFromJWT(s.access_token);
      const guardianId = jwtUserId || s.user?.id || 'g-1';
      const newSession: SupabaseSession = {
        accessToken: s.access_token,
        refreshToken: s.refresh_token,
        expiresAt: s.expires_at ? s.expires_at * 1000 : Date.now() + 3600 * 1000,
        guardianId,
        email: s.user?.email,
      };
      client.setSession(newSession);
      if (jwtUserId) {
        await ensureGuardianProfileInSupabase(jwtUserId, s.access_token, fullName);
      }
      return { success: true };
    }

    return { success: false, error: 'No se pudo obtener la sesión desde el token de Apple.' };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'Error durante el inicio de sesión con Apple.',
    };
  }
}

export async function signInWithAppleInSupabase(): Promise<{
  success: boolean;
  cancelled?: boolean;
  error?: string;
}> {
  const client = getSupabaseClient();

  try {
    // 1. Intentar flujo nativo de Apple en iOS (Face ID / Touch ID / Apple ID Prompt)
    if (Platform.OS === 'ios') {
      let isAvailable = false;
      let AppleAuth: any = null;
      let CryptoModule: any = null;

      try {
        AppleAuth = require('expo-apple-authentication');
        isAvailable = await AppleAuth.isAvailableAsync();
      } catch {
        isAvailable = false;
      }

      if (isAvailable && AppleAuth) {
        try {
          CryptoModule = require('expo-crypto');
        } catch {
          CryptoModule = null;
        }

        // Generar nonce criptográfico para validar la sesión
        const rawNonce =
          Math.random().toString(36).substring(2, 15) +
          Math.random().toString(36).substring(2, 15) +
          Date.now().toString(36);

        let hashedNonce: string | undefined = undefined;
        if (CryptoModule?.digestStringAsync) {
          hashedNonce = await CryptoModule.digestStringAsync(
            CryptoModule.CryptoDigestAlgorithm.SHA256,
            rawNonce
          );
        }

        const credential = await AppleAuth.signInAsync({
          requestedScopes: [
            AppleAuth.AppleAuthenticationScope.FULL_NAME,
            AppleAuth.AppleAuthenticationScope.EMAIL,
          ],
          nonce: hashedNonce,
        });

        if (!credential?.identityToken) {
          return { success: false, error: 'No se recibió un token de identidad de Apple.' };
        }

        let fullName: string | undefined;
        if (credential.fullName?.givenName || credential.fullName?.familyName) {
          fullName = [credential.fullName.givenName, credential.fullName.familyName]
            .filter(Boolean)
            .join(' ');
        }

        return await signInWithAppleIdTokenInSupabase(
          credential.identityToken,
          hashedNonce ? rawNonce : undefined,
          fullName
        );
      }
    }

    // 2. Flujo Fallback vía OAuth (Web / Android / Simulación)
    await StorageService.setItem('oauth_in_progress', 'true');
    const redirectUrl = Linking.createURL('auth/callback');

    if (Platform.OS === 'web') {
      const { error } = await supabaseJs.auth.signInWithOAuth({
        provider: 'apple',
        options: {
          redirectTo: typeof window !== 'undefined' ? new URL('/auth/callback', window.location.origin).href : redirectUrl,
        },
      });
      if (error) {
        await StorageService.removeItem('oauth_in_progress');
        return { success: false, error: error.message };
      }
      return { success: true };
    }

    let resolvedUrl: string | null = null;
    let resolveUrlPromise: (url: string | null) => void = () => {};
    const urlPromise = new Promise<string | null>((resolve) => {
      resolveUrlPromise = resolve;
    });

    const urlListener = Linking.addEventListener('url', (event) => {
      if (
        event.url &&
        (event.url.includes('access_token') ||
          event.url.includes('code') ||
          event.url.includes('error='))
      ) {
        resolvedUrl = event.url;
        try {
          WebBrowser.dismissAuthSession();
        } catch {}
        resolveUrlPromise(event.url);
      }
    });

    const { data, error } = await supabaseJs.auth.signInWithOAuth({
      provider: 'apple',
      options: {
        redirectTo: redirectUrl,
        skipBrowserRedirect: true,
      },
    });

    if (error) {
      urlListener.remove();
      await StorageService.removeItem('oauth_in_progress');
      return { success: false, error: error.message };
    }

    if (!data?.url) {
      urlListener.remove();
      await StorageService.removeItem('oauth_in_progress');
      return { success: false, error: 'No se pudo generar la URL de autenticación con Apple.' };
    }

    const browserResultPromise = WebBrowser.openAuthSessionAsync(data.url, redirectUrl);

    const raceResult = await Promise.race([
      browserResultPromise,
      urlPromise.then((u) => (u ? { type: 'success' as const, url: u } : null)),
    ]);

    let finalUrl: string | null =
      raceResult && 'url' in raceResult && raceResult.url ? raceResult.url : resolvedUrl;

    if (!finalUrl || (!finalUrl.includes('access_token') && !finalUrl.includes('code'))) {
      const fallbackUrl = await Promise.race([
        urlPromise,
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 3000)),
      ]);
      if (fallbackUrl) finalUrl = fallbackUrl;
    }

    urlListener.remove();

    if (finalUrl && (finalUrl.includes('access_token') || finalUrl.includes('code'))) {
      const handled = await handleAuthCallbackUrl(finalUrl);
      if (handled) {
        await StorageService.removeItem('oauth_in_progress');
        return { success: true };
      }
    }

    const { data: curSession } = await supabaseJs.auth.getSession();
    if (curSession?.session) {
      const s = curSession.session;
      const jwtUserId = extractUserIdFromJWT(s.access_token);
      const guardianId = jwtUserId || s.user?.id || 'g-1';
      const newSession: SupabaseSession = {
        accessToken: s.access_token,
        refreshToken: s.refresh_token,
        expiresAt: s.expires_at ? s.expires_at * 1000 : Date.now() + 3600 * 1000,
        guardianId,
        email: s.user?.email,
      };
      client.setSession(newSession);
      if (jwtUserId) {
        await ensureGuardianProfileInSupabase(jwtUserId, s.access_token);
      }
      await StorageService.removeItem('oauth_in_progress');
      return { success: true };
    }

    await StorageService.removeItem('oauth_in_progress');
    if (raceResult && 'type' in raceResult && raceResult.type === 'cancel') {
      return { success: false, cancelled: true };
    }

    return { success: false, error: 'No se pudo completar la sesión con Apple.' };
  } catch (err: any) {
    await StorageService.removeItem('oauth_in_progress').catch(() => {});
    if (
      err.code === 'ERR_CANCELED' ||
      err.code === '1001' ||
      err.code === 'ERR_REQUEST_CANCELED' ||
      err.message?.toLowerCase().includes('cancel') ||
      err.message?.toLowerCase().includes('user canceled')
    ) {
      return { success: false, cancelled: true };
    }
    return {
      success: false,
      error: err.message || 'Error durante el inicio de sesión con Apple.',
    };
  }
}






const profileCommands = new ChildProfileCommands({
 actor:()=>getSupabaseClient().getSession()?.guardianId??null,
 hash:value=>Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256,value),
 randomId:()=>Crypto.randomUUID(),
 rpc:(name,args)=>performScopedRpc(getSupabaseClient(),name,args),
});

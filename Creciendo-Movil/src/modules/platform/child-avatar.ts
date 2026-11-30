export interface AvatarScope { readonly guardianId: string; readonly careSpaceId: string; readonly childId: string }
export interface AvatarSession { readonly guardianId: string; readonly accessToken: string; readonly supabaseUrl: string; readonly anonKey: string }
export interface AvatarResolution { readonly uri: string; readonly path: string; readonly expiresAt: number; readonly cacheKey: string }
export interface AvatarTransport {
  authorize(session: AvatarSession, scope: AvatarScope): Promise<boolean>;
  list(session: AvatarSession, prefix: string, search?: string): Promise<readonly string[]>;
  sign(session: AvatarSession, path: string, expiresInSeconds: number): Promise<string | null>;
}
export interface AvatarDependencies {
  getSession(): Promise<AvatarSession | null>;
  getCurrentGuardian(): string | undefined;
  readonly transport: AvatarTransport;
  readonly now?: () => number;
}
const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/iu;
const LEAF = /^[A-Za-z0-9_-]{1,140}\.(?:jpg|jpeg|png|webp|heic)$/iu;
export const avatarScopeKey = (scope: AvatarScope): string => `${scope.guardianId}|${scope.careSpaceId}|${scope.childId}|avatar.v1`;

/** Old public/signed links are hints only; every usable object is signed again. */
export function childAvatarPath(value: string | undefined, scope: AvatarScope, supabaseUrl: string): string | undefined {
  if (!value || value.length > 8192) return;
  let path = value;
  try {
    if (/^https?:/iu.test(path)) {
      const url = new URL(path);
      if (url.origin !== new URL(supabaseUrl).origin) return;
      const match = url.pathname.match(/^\/storage\/v1\/object\/(?:public|sign|authenticated)\/avatars\/(.+)$/u);
      if (!match) return;
      path = decodeURIComponent(match[1]);
    }
  } catch { return; }
  const parts = path.split('/');
  if (parts[0] !== scope.guardianId || !LEAF.test(parts.at(-1) ?? '')) return;
  if (parts.length === 3 && parts[1] === scope.childId) return path;
  if (parts.length === 2 && parts[1].startsWith(`child_${scope.childId}_`)) return path;
}

export class ChildAvatarResolver {
  private readonly cache = new Map<string, AvatarResolution & { issuedAt: number }>();
  private readonly pending = new Map<string, Promise<AvatarResolution | undefined>>();
  private readonly requests = new Map<string, object>();
  private readonly listeners = new Set<(key?: string) => void>();
  private generation = 0;
  constructor(private readonly dependencies: AvatarDependencies) {}

  subscribe(listener: (key?: string) => void): () => void {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  }
  clear(): void {
    this.generation += 1;
    this.cache.clear(); this.pending.clear(); this.requests.clear();
    this.listeners.forEach((listener) => listener());
  }
  invalidate(scope: AvatarScope): void {
    const key = avatarScopeKey(scope);
    this.cache.delete(key); this.pending.delete(key);
    this.requests.delete(key);
    this.listeners.forEach((listener) => listener(key));
  }

  async resolve(scope: AvatarScope, legacyReference?: string): Promise<AvatarResolution | undefined> {
    if (![scope.guardianId, scope.careSpaceId, scope.childId].every((v) => UUID.test(v))) return;
    const session = await this.dependencies.getSession();
    if (!session || session.guardianId !== scope.guardianId || this.dependencies.getCurrentGuardian() !== scope.guardianId) return;
    const key = avatarScopeKey(scope);
    const now = (this.dependencies.now ?? Date.now)();
    const cached = this.cache.get(key);
    if (cached && now >= cached.issuedAt && now < cached.expiresAt - 10_000) return cached;
    if (this.pending.has(key)) return this.pending.get(key);
    const generation = this.generation;
    const request = {};
    if (this.requests.size >= 32) return;
    this.requests.set(key, request);
    const current = () => generation === this.generation && request === this.requests.get(key) && this.dependencies.getCurrentGuardian() === scope.guardianId;
    const execute = async (): Promise<AvatarResolution | undefined> => {
      try {
        if (!await this.dependencies.transport.authorize(session, scope) || !current()) return;
        const canonical = await this.dependencies.transport.list(session, `${scope.guardianId}/${scope.childId}`);
        let paths = canonical.filter((p) => childAvatarPath(p, scope, session.supabaseUrl));
        if (!paths.length) {
          const legacy = await this.dependencies.transport.list(session, scope.guardianId, `child_${scope.childId}_`);
          paths = legacy.filter((p) => childAvatarPath(p, scope, session.supabaseUrl));
        }
        const hint = childAvatarPath(legacyReference, scope, session.supabaseUrl);
        if (hint && !paths.includes(hint)) paths.push(hint);
        for (const path of paths.slice(0, 5)) {
          if (!current()) return;
          const uri = await this.dependencies.transport.sign(session, path, 120);
          if (!uri || !current()) continue;
          const signed = new URL(uri);
          if (!signed.pathname.startsWith('/storage/v1/object/sign/avatars/') || childAvatarPath(uri, scope, session.supabaseUrl) !== path) continue;
          const result = { uri, path, expiresAt: now + 120_000, issuedAt: now, cacheKey: `${key}|${path}` };
          this.cache.delete(key);
          this.cache.set(key, result);
          while (this.cache.size > 32) this.cache.delete(this.cache.keys().next().value!);
          return result;
        }
      } catch { /* Read failures show the existing initials, never a public URL. */ }
    };
    const pending = execute();
    this.pending.set(key, pending);
    try { return await pending; }
    finally {
      if (this.pending.get(key) === pending) this.pending.delete(key);
      if (this.requests.get(key) === request) this.requests.delete(key);
    }
  }
}

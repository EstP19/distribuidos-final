import { ChildAvatarResolver } from './child-avatar';

const guardianId = '00000000-0000-4000-8000-000000000001';
const childId = '00000000-0000-4000-8000-000000000011';
const careSpaceId = '00000000-0000-4000-8000-000000000010';
const scope = { guardianId, childId, careSpaceId };
const objectPath = `${guardianId}/${childId}/opaque.jpg`;
const legacyPath = `${guardianId}/child_${childId}_legacy.jpg`;

function setup() {
  let actor: string | undefined = guardianId;
  let now = 1_000;
  const authorize = jest.fn().mockResolvedValue(true);
  const list = jest.fn().mockImplementation(async (_session, prefix: string) => prefix.endsWith(childId) ? [objectPath] : [legacyPath]);
  const sign = jest.fn().mockImplementation(async (_session, path: string) => `https://storage.example.invalid/storage/v1/object/sign/avatars/${path}?token=opaque`);
  const resolver = new ChildAvatarResolver({
    getSession: async () => actor ? { guardianId: actor, accessToken: 'fixture', supabaseUrl: 'https://storage.example.invalid', anonKey: 'fixture-key' } : null,
    getCurrentGuardian: () => actor,
    transport: { authorize, list, sign }, now: () => now,
  });
  return { resolver, authorize, list, sign, setActor: (value?: string) => { actor = value; }, advance: (ms: number) => { now += ms; } };
}

test('discovers a remote avatar without an avatar column and reuses its short-lived signed URL', async () => {
  const f = setup();
  const first = await f.resolver.resolve(scope);
  expect(first?.uri).toContain('/object/sign/avatars/');
  expect(first?.path).toBe(objectPath);
  expect((await f.resolver.resolve(scope))?.uri).toBe(first?.uri);
  expect(f.authorize).toHaveBeenCalledTimes(1);
  expect(f.sign).toHaveBeenCalledTimes(1);
  f.advance(111_000);
  await f.resolver.resolve(scope);
  expect(f.authorize).toHaveBeenCalledTimes(2);
  expect(f.sign).toHaveBeenCalledTimes(2);
});

test('renews a legacy public URL with current authorization instead of reusing its public or signed bearer link', async () => {
  const f = setup();
  f.list.mockImplementation(async (_session, prefix: string) => prefix.endsWith(childId) ? [] : [legacyPath]);
  const result = await f.resolver.resolve(scope, `https://storage.example.invalid/storage/v1/object/public/avatars/${legacyPath}`);
  expect(f.sign).toHaveBeenCalledWith(expect.anything(), legacyPath, 120);
  expect(result?.uri).toContain('/object/sign/');
});

test('does not sign another child or guardian object even if a cached URL is supplied', async () => {
  const f = setup();
  f.list.mockResolvedValue([]);
  const foreign = `${guardianId}/child_00000000-0000-4000-8000-000000000099_other.jpg`;
  expect(await f.resolver.resolve(scope, foreign)).toBeUndefined();
  expect(f.sign).not.toHaveBeenCalled();
  f.setActor('00000000-0000-4000-8000-000000000099');
  expect(await f.resolver.resolve(scope, legacyPath)).toBeUndefined();
});

test('never caches a permission denial and never lists or signs a denied child', async () => {
  const f = setup();
  f.authorize.mockResolvedValue(false);
  expect(await f.resolver.resolve(scope)).toBeUndefined();
  expect(await f.resolver.resolve(scope)).toBeUndefined();
  expect(f.authorize).toHaveBeenCalledTimes(2);
  expect(f.list).not.toHaveBeenCalled();
  expect(f.sign).not.toHaveBeenCalled();
});

test('rejects a late signed image after logout and invalidates a replaced avatar', async () => {
  const f = setup();
  let complete: ((value: string) => void) | undefined;
  f.sign.mockImplementationOnce(() => new Promise<string>((resolve) => { complete = resolve; }));
  const pending = f.resolver.resolve(scope);
  await Promise.resolve(); await Promise.resolve(); await Promise.resolve();
  f.setActor(undefined);
  complete?.(`https://storage.example.invalid/storage/v1/object/sign/avatars/${objectPath}?token=opaque`);
  expect(await pending).toBeUndefined();
  f.setActor(guardianId);
  await f.resolver.resolve(scope);
  f.resolver.invalidate(scope);
  await f.resolver.resolve(scope);
  expect(f.sign).toHaveBeenCalledTimes(3);
});

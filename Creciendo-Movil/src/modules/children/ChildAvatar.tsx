import React, { useEffect, useState } from 'react';
import { AppState, type ImageStyle, type StyleProp } from 'react-native';
import { Image } from 'expo-image';
import { getSupabaseClient } from '../platform/supabase-client';
import { avatarScopeKey, type AvatarResolution } from '../platform/child-avatar';
import { getChildAvatarResolver } from '../platform/child-avatar-runtime';

export interface ChildAvatarProps {
  readonly childId: string;
  readonly careSpaceId?: string;
  readonly reference?: string;
  readonly fallback: React.ReactNode;
  readonly style?: StyleProp<ImageStyle>;
}

export function ChildAvatar({ childId, careSpaceId, reference, fallback, style }: ChildAvatarProps): React.JSX.Element {
  const client = getSupabaseClient();
  const [, setAuthRevision] = useState(0);
  const guardianId = client.getSession()?.guardianId;
  const key = guardianId && careSpaceId ? avatarScopeKey({ guardianId, careSpaceId, childId }) : undefined;
  const [image, setImage] = useState<{ key: string; value: AvatarResolution }>();

  useEffect(() => typeof client.onAuthStateChange === 'function'
    ? client.onAuthStateChange(() => setAuthRevision((revision) => revision + 1)) : undefined, [client]);

  useEffect(() => {
    if (!guardianId || !careSpaceId || !key) return;
    const scope = { guardianId, careSpaceId, childId };
    const avatars = getChildAvatarResolver();
    let cancelled = false;
    let generation = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const load = async () => {
      const request = ++generation;
      if (timer) clearTimeout(timer);
      const resolved = await avatars.resolve(scope, reference);
      if (cancelled || request !== generation || getSupabaseClient().getSession()?.guardianId !== guardianId) return;
      setImage(resolved ? { key, value: resolved } : undefined);
      if (resolved) timer = setTimeout(() => { void load(); }, Math.max(1_000, resolved.expiresAt - Date.now() - 10_000));
    };
    void load();
    const unsubscribe = avatars.subscribe((changed) => { if (!changed || changed === key) void load(); });
    const appState = AppState.addEventListener('change', (state) => { if (state === 'active') void load(); });
    return () => { cancelled = true; if (timer) clearTimeout(timer); unsubscribe(); appState.remove(); };
  }, [guardianId, careSpaceId, childId, key, reference]);

  if (!key || image?.key !== key) return <>{fallback}</>;
  return <Image testID="private-child-avatar" source={{ uri: image.value.uri, cacheKey: image.value.cacheKey }} cachePolicy="memory" contentFit="cover" accessibilityLabel="Foto del perfil" style={style} onError={() => setImage(undefined)} />;
}

import React, { createContext, useCallback, useContext, useEffect, useState, useSyncExternalStore } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Stack } from 'expo-router';
import { getSupabaseClient } from '../platform/supabase-client';
import { resetOnboardingDraft } from '../onboarding/onboarding-draft-store';

const SessionRouteAccess = createContext(false);
export const useSessionRouteAccess = () => useContext(SessionRouteAccess);

// Presentation protection only: every server operation still authorizes its scope.
export function SessionRouteProvider({ children }: { children: React.ReactNode }) {
  const client = getSupabaseClient();
  const [ready, setReady] = useState(() => Boolean(client.getSession()));
  const subscribe = useCallback((changed: () => void) => client.onAuthStateChange((_event, session) => {
    if (!session) resetOnboardingDraft();
    setReady(true);
    changed();
  }), [client]);
  const snapshot = useCallback(() => client.getSession(), [client]);
  const session = useSyncExternalStore(subscribe, snapshot, snapshot);
  useEffect(() => {
    if (ready) return;
    let current = true;
    void client.restoreSession().catch(() => null).finally(() => { if (current) setReady(true); });
    return () => { current = false; };
  }, [client, ready]);

  if (!ready) return <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}><ActivityIndicator accessibilityLabel="Comprobando sesión" /></View>;
  return <SessionRouteAccess.Provider value={Boolean(session)}>{children}</SessionRouteAccess.Provider>;
}

export function SessionRouteStack() {
  const signedIn = useSessionRouteAccess();
  return <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={signedIn} redirectTo="/(onboarding)/welcome">
        <Stack.Screen name="(app)" />
      </Stack.Protected>
    </Stack>;
}

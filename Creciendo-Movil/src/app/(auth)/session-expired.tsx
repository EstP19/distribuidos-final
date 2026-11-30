import React from 'react';
import { useRouter } from 'expo-router';
import { SessionExpiredScreenScreen } from '../../screens/session/SessionExpiredScreenScreen';
import { getSupabaseClient } from '../../modules/platform/supabase-client';

export default function SessionExpiredRoute() {
  const router = useRouter();

  return (
    <SessionExpiredScreenScreen
      onReauthenticate={async () => {
        try {
          getSupabaseClient().clearSession();
        } catch {}
        router.replace('/(auth)/sign-in' as any);
      }}
    />
  );
}

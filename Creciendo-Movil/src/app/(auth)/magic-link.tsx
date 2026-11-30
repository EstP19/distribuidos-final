import React from 'react';
import { useRouter } from 'expo-router';
import { MagicLinkScreenScreen } from '../../screens/session/MagicLinkScreenScreen';
import { sendMagicLinkInSupabase } from '../../modules/platform/supabase-client';

export default function MagicLinkRoute() {
  const router = useRouter();

  return (
    <MagicLinkScreenScreen
      onRequestMagicLink={async (email: string) => {
        const result = await sendMagicLinkInSupabase(email);
        if (!result.success) {
          throw new Error(result.error || 'Error al enviar el enlace mágico.');
        }
      }}
      onNavigateSignIn={() => router.push('/(auth)/sign-in' as any)}
    />
  );
}

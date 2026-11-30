import React from 'react';
import { useRouter } from 'expo-router';
import { ForgotPasswordScreenScreen } from '../../screens/session/ForgotPasswordScreenScreen';
import { requestPasswordResetInSupabase } from '../../modules/platform/supabase-client';

export default function ForgotPasswordRoute() {
  const router = useRouter();

  return (
    <ForgotPasswordScreenScreen
      onRequestPasswordReset={async (email: string) => {
        const result = await requestPasswordResetInSupabase(email);
        if (!result.success) {
          throw new Error(result.error || 'Error al procesar la solicitud.');
        }
      }}
      onNavigateSignIn={() => router.push('/(auth)/sign-in' as any)}
    />
  );
}

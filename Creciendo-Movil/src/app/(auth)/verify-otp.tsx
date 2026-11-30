import React from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { VerifyOtpScreenScreen } from '../../screens/session/VerifyOtpScreenScreen';
import {
  verifyOtpInSupabase,
  resendOtpInSupabase,
  checkGuardianHasChildrenInSupabase,
} from '../../modules/platform/supabase-client';

export default function VerifyOtpRoute() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string; type?: 'signup' | 'recovery' | 'magiclink' | 'email' }>();
  const email = params.email || '';
  const otpType = params.type || 'signup';

  return (
    <VerifyOtpScreenScreen
      email={email || 'tu@correo.com'}
      onVerifyOtp={async (code: string) => {
        const result = await verifyOtpInSupabase(email, code, otpType);
        if (!result.success) {
          throw new Error(result.error || 'Código de verificación inválido o expirado.');
        }

        const checkResult = await checkGuardianHasChildrenInSupabase();
        if (checkResult === 'HAS_CHILDREN') {
          router.replace('/(app)/(tabs)' as any);
        } else {
          router.replace('/(onboarding)/welcome' as any);
        }
      }}
      onResendOtp={async () => {
        if (!email) {
          throw new Error('Por favor ingresa tu correo electrónico.');
        }
        const result = await resendOtpInSupabase(email, 'signup');
        if (!result.success) {
          throw new Error(result.error || 'Error al reenviar el código.');
        }
      }}
      onNavigateSignIn={() => router.push('/(auth)/sign-in' as any)}
    />
  );
}

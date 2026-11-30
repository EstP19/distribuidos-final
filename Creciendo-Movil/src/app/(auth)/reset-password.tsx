import React from 'react';
import { useRouter } from 'expo-router';
import { ResetPasswordScreenScreen } from '../../screens/session/ResetPasswordScreenScreen';
import { updatePasswordInSupabase } from '../../modules/platform/supabase-client';

export default function ResetPasswordRoute() {
  const router = useRouter();

  return (
    <ResetPasswordScreenScreen
      onResetPassword={async (newPassword: string) => {
        const result = await updatePasswordInSupabase(newPassword);
        if (!result.success) {
          throw new Error(result.error || 'Error al actualizar la contraseña.');
        }
      }}
      onNavigateSignIn={() => router.push('/(auth)/sign-in' as any)}
      onNavigateForgotPassword={() => router.push('/(auth)/forgot-password' as any)}
    />
  );
}

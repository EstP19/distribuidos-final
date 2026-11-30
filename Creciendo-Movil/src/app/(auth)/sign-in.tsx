import React from 'react';
import { useRouter } from 'expo-router';
import { SignInScreenScreen } from '../../screens/session/SignInScreenScreen';
import {
  signInWithSupabase,
  signInWithGoogleInSupabase,
  signInWithAppleInSupabase,
} from '../../modules/platform/supabase-client';

import { useAuthDestination } from '../../modules/session/use-auth-destination';

export default function SignInRoute() {
  const router = useRouter();

  const { afterPasswordAuth, afterProviderAuth } = useAuthDestination(true);

  return (
    <SignInScreenScreen
      onSignIn={async (email: string, pass: string) => {
        const result = await signInWithSupabase(email, pass);
        if (!result.success) {
          throw new Error(result.error || 'Credenciales inválidas en Supabase.');
        }
        await afterPasswordAuth();
      }}
      onGoogleSignIn={async () => {
        const result = await signInWithGoogleInSupabase();
        if (result.cancelled) return;
        if (!result.success) {
          throw new Error(result.error || 'Error al iniciar sesión con Google.');
        }
        afterProviderAuth();
      }}
      onAppleSignIn={async () => {
        const result = await signInWithAppleInSupabase();
        if (result.cancelled) return;
        if (!result.success) {
          throw new Error(result.error || 'Error al iniciar sesión con Apple.');
        }
        afterProviderAuth();
      }}
      onNavigateSignUp={() => router.push('/(auth)/sign-up' as any)}
      onNavigateForgotPassword={() => router.push('/(auth)/forgot-password' as any)}
      onNavigateMagicLink={() => router.push('/(auth)/magic-link' as any)}
      onBack={() => {
        if (router.canGoBack()) router.back();
        else router.replace('/(auth)/sign-up' as any);
      }}
    />
  );
}





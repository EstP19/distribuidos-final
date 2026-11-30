import React from 'react';
import { useRouter } from 'expo-router';
import { OauthProviderSheetScreen, OAuthProvider } from '../../screens/session/OauthProviderSheetScreen';
import {
  signInWithGoogleInSupabase,
  signInWithAppleInSupabase,
  checkGuardianHasChildrenInSupabase,
} from '../../modules/platform/supabase-client';

export default function ProvidersRoute() {
  const router = useRouter();

  const handleSelectProvider = async (provider: OAuthProvider) => {
    if (provider === 'google') {
      const result = await signInWithGoogleInSupabase();
      if (result.cancelled) return;
      if (!result.success) {
        throw new Error(result.error || 'Error al conectar con Google.');
      }
      try {
        const check = await checkGuardianHasChildrenInSupabase();
        if (check === 'HAS_CHILDREN') {
          router.replace('/(app)/(tabs)' as any);
        } else {
          router.replace('/(onboarding)/child-identity' as any);
        }
      } catch {
        router.replace('/(app)/(tabs)' as any);
      }
    } else if (provider === 'apple') {
      const result = await signInWithAppleInSupabase();
      if (result.cancelled) return;
      if (!result.success) {
        throw new Error(result.error || 'Error al conectar con Apple.');
      }
      try {
        const check = await checkGuardianHasChildrenInSupabase();
        if (check === 'HAS_CHILDREN') {
          router.replace('/(app)/(tabs)' as any);
        } else {
          router.replace('/(onboarding)/child-identity' as any);
        }
      } catch {
        router.replace('/(app)/(tabs)' as any);
      }
    } else {
      throw new Error('Proveedor no soportado actualmente.');
    }
  };

  return (
    <OauthProviderSheetScreen
      onSelectProvider={handleSelectProvider}
      onNavigateSignIn={() => router.push('/(auth)/sign-in' as any)}
    />
  );
}


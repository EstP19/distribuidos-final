import React from 'react';
import { useRouter } from 'expo-router';
import { SignUpScreenScreen } from '../../screens/session/SignUpScreenScreen';
import {
  signUpWithSupabase,
  signInWithGoogleInSupabase,
  signInWithAppleInSupabase,
} from '../../modules/platform/supabase-client';
import { useAuthDestination } from '../../modules/session/use-auth-destination';
import { AIConsentService } from '../../services/ai-consent-service';

export default function SignUpRoute() {
  const router = useRouter();

  const { afterPasswordAuth, afterProviderAuth } = useAuthDestination(false);

  return (
    <SignUpScreenScreen
      onSignUp={async (email: string, pass: string, name?: string, _country?: string, acceptAiTerms = true) => {
        const result = await signUpWithSupabase(email, pass, name);
        if (!result.success) {
          throw new Error(result.error || 'Error al registrar la cuenta en Supabase.');
        }
        await AIConsentService.saveAIConsent(acceptAiTerms);
        await afterPasswordAuth();
      }}
      onGoogleSignUp={async () => {
        const result = await signInWithGoogleInSupabase();
        if (result.cancelled) return;
        if (!result.success) {
          throw new Error(result.error || 'Error al registrarse con Google.');
        }
        await AIConsentService.saveAIConsent(true);
        afterProviderAuth();
      }}
      onAppleSignUp={async () => {
        const result = await signInWithAppleInSupabase();
        if (result.cancelled) return;
        if (!result.success) {
          throw new Error(result.error || 'Error al registrarse con Apple.');
        }
        await AIConsentService.saveAIConsent(true);
        afterProviderAuth();
      }}
      onNavigateSignIn={() => router.push('/(auth)/sign-in' as any)}
      onBack={() => {
        if (router.canGoBack()) router.back();
        else router.replace('/(onboarding)/welcome' as any);
      }}
    />
  );
}


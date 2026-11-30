import React from 'react';
import { useRouter } from 'expo-router';
import { AccountSettingsScreenScreen } from '../../../screens/dashboard/AccountSettingsScreenScreen';
import { getSupabaseClient, getActiveChild, signOutFromSupabase } from '../../../modules/platform/supabase-client';
import { getCancellationRegistry } from '../../../modules/platform/cancellation-registry';
import { getOnboardingDraft } from '../../../modules/onboarding/onboarding-draft-store';
import { useModeContext } from '@/providers/mode-provider';

export default function SettingsTabRoute() {
  const router = useRouter();
  const client = getSupabaseClient();
  const session = client.getSession();
  const activeChild = getActiveChild();
  const draft = getOnboardingDraft();
  const modeContext = useModeContext();

  return (
    <AccountSettingsScreenScreen
      guardianEmail={session?.email || 'guardian@ejemplo.com'}
      careSpaceName={activeChild?.careSpaceName || draft.careSpaceName || 'Espacio Familiar'}
      themeMode={modeContext?.mode}
      onThemeModeChange={(newMode) => {
        modeContext?.setMode(newMode);
      }}
      onOpenChildSelector={() => router.push('/(app)/children/select' as any)}
      onSignOut={async () => {
        getCancellationRegistry().cancelAll('Guardian cerró sesión');
        await signOutFromSupabase();
        router.replace('/(auth)/sign-in' as any);
      }}
    />
  );
}




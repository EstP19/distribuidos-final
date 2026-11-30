import { useCallback, useRef } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { checkGuardianHasChildrenInSupabase, getSupabaseClient } from '../platform/supabase-client';
import { AIConsentService } from '../../services/ai-consent-service';
import { authDestination } from './auth-destination';

// A form loses authority to navigate when the callback route takes focus.
export function useAuthDestination(syncConsents: boolean) {
  const router = useRouter();
  const lifecycle = useRef({ focused: false, generation: 0 });
  useFocusEffect(useCallback(() => {
    const state = lifecycle.current;
    state.focused = true;
    return () => { state.focused = false; state.generation++; };
  }, []));
  const afterPasswordAuth = useCallback(async () => {
    const state = lifecycle.current;
    if (!state.focused) return;
    const generation = ++state.generation;
    const actor = getSupabaseClient().getSession()?.guardianId;
    if (!actor) { router.replace('/(auth)/sign-in'); return; }
    const current = () => state.focused && state.generation === generation && getSupabaseClient().getSession()?.guardianId === actor;
    try {
      if (syncConsents) await AIConsentService.syncConsentsFromSupabase();
      if (!current()) return;
      const result = await checkGuardianHasChildrenInSupabase();
      if (current()) router.replace(authDestination(result));
    } catch { if (current()) router.replace('/(auth)/sign-in'); }
  }, [router, syncConsents]);
  const afterProviderAuth = useCallback(() => {
    if (lifecycle.current.focused && getSupabaseClient().getSession()?.guardianId) {
      // Both browser-only returns and deep links converge on this one owner.
      router.replace('/auth/callback');
    }
  }, [router]);
  return { afterPasswordAuth, afterProviderAuth };
}

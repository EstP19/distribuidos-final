import React, { useEffect } from 'react';
import { View, ActivityIndicator, Platform, StyleSheet } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { handleAuthCallbackUrl, checkGuardianHasChildrenInSupabase, getSupabaseClient } from '../../modules/platform/supabase-client';
import { AIConsentService } from '../../services/ai-consent-service';
import { StorageService } from '../../services/storage';
import { authDestination } from '../../modules/session/auth-destination';
import { useCreciendoTheme } from '../../ui/semantic-theme';

WebBrowser.maybeCompleteAuthSession();

export default function AuthCallbackRoute() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const code = typeof params.code === 'string' ? params.code : undefined;
  const accessToken = typeof params.access_token === 'string' ? params.access_token : undefined;
  const refreshToken = typeof params.refresh_token === 'string' ? params.refresh_token : undefined;
  const theme = useCreciendoTheme();
  useEffect(() => {
    let mounted = true;
    void (async () => {
      try {
        const client = getSupabaseClient();
        if (code || (accessToken && refreshToken)) {
          await handleAuthCallbackUrl(code ? `auth/callback?code=${encodeURIComponent(code)}` : `auth/callback#access_token=${encodeURIComponent(accessToken!)}&refresh_token=${encodeURIComponent(refreshToken!)}`);
        } else if (!client.getSession() || Platform.OS === 'web') {
          const initial = Platform.OS === 'web' ? window.location.href : await Linking.getInitialURL();
          if (!mounted) return;
          if (initial) await handleAuthCallbackUrl(initial);
        }
        if (!mounted) return;
        const session = await client.restoreSession();
        if (!mounted) return;
        if (!session?.guardianId || client.getSession()?.guardianId !== session.guardianId) {
          router.replace('/(auth)/sign-in'); return;
        }
        const actor = session.guardianId;
        await AIConsentService.syncConsentsFromSupabase(actor).catch(() => null);
        if (!mounted || client.getSession()?.guardianId !== actor) return;
        const result = await checkGuardianHasChildrenInSupabase();
        if (!mounted || client.getSession()?.guardianId !== actor) return;
        await StorageService.removeItem('oauth_in_progress').catch(() => {});
        if (mounted && client.getSession()?.guardianId === actor) router.replace(authDestination(result));
      } catch { if (mounted) router.replace('/(auth)/sign-in'); }
    })();
    return () => { mounted = false; };
  }, [router, code, accessToken, refreshToken]);
  return <View style={[styles.container, { backgroundColor: theme.background }]}><ActivityIndicator size="large" color={theme.actionPrimary} /></View>;
}
const styles = StyleSheet.create({ container: { flex: 1, alignItems: 'center', justifyContent: 'center' } });

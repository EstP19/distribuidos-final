import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import * as Linking from 'expo-linking';
import {
  getSupabaseClient,
  checkGuardianHasChildrenInSupabase,
  handleAuthCallbackUrl,
} from '../modules/platform/supabase-client';
import { authDestination } from '../modules/session/auth-destination';
import { StorageService } from '../services/storage';
import { AIConsentService } from '../services/ai-consent-service';
import { useCreciendoTheme } from '../ui/semantic-theme';

export default function RootIndex() {
  const [loading, setLoading] = useState(true);
  const [destination, setDestination] = useState<string | null>(null);
  const theme = useCreciendoTheme();

  useEffect(() => {
    let mounted = true;
    async function determineRoute() {
      try {
        const isOAuth = await StorageService.getItem<string>('oauth_in_progress').catch(() => null);
        console.log('[RootIndex] oauth_in_progress flag:', isOAuth);

        const initialUrl = await Linking.getInitialURL();

        if (initialUrl && (initialUrl.includes('access_token') || initialUrl.includes('code'))) {
          await handleAuthCallbackUrl(initialUrl);
        }

        const client = getSupabaseClient();
        let session = await client.restoreSession();

        if (!session && isOAuth) {
          console.log('[RootIndex] Waiting for OAuth deep link...');
          for (let i = 0; i < 15; i++) {
            await new Promise((r) => setTimeout(r, 200));
            session = await client.restoreSession();
            if (session) {

              break;
            }
          }
          await StorageService.removeItem('oauth_in_progress').catch(() => {});
        } else if (!session) {
          await new Promise((r) => setTimeout(r, 300));
          session = await client.restoreSession();
        }


        if (!session) {
          if (mounted) {
            console.log('[RootIndex] No session found, redirecting to welcome');
            setDestination('/(onboarding)/welcome');
            setLoading(false);
          }
          return;
        }

        // Sincronizar permisos guardados en Supabase
        await AIConsentService.syncConsentsFromSupabase(session.guardianId).catch(() => null);

        const checkResult = await checkGuardianHasChildrenInSupabase();

        if (mounted) {
          if (client.getSession()?.guardianId !== session.guardianId) return;
          setDestination(authDestination(checkResult));
          setLoading(false);
        }
      } catch {
        if (mounted) {
          setDestination('/(auth)/sign-in');
          setLoading(false);
        }
      }
    }

    void determineRoute();
    return () => {
      mounted = false;
    };
  }, []);

  if (loading || !destination) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.background, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={theme.actionPrimary} />
      </View>
    );
  }

  return <Redirect href={destination as any} />;
}

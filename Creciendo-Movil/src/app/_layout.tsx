import { AppDialogRoot } from '@/ui/app-dialog';
import React, { useEffect } from 'react';
import { Platform, StyleSheet, View, type DimensionValue } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import * as WebBrowser from 'expo-web-browser';
import { ThemeProvider } from '@/providers/theme-provider';
import { ActiveChildProvider } from '../context/ActiveChildContext';
import '../services/supabase';
import { SessionRouteProvider, SessionRouteStack } from '../modules/session/session-route-stack';

void WebBrowser.maybeCompleteAuthSession();
void SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  const app = (
    <AppDialogRoot>
      <SessionRouteProvider>
        <ActiveChildProvider>
          <SessionRouteStack />
        </ActiveChildProvider>
      </SessionRouteProvider>
    </AppDialogRoot>
  );

  return (
    <ThemeProvider defaultMode="light">
      {Platform.OS === 'web' ? (
        <View style={styles.webPage}>
          <View style={styles.webApp}>{app}</View>
        </View>
      ) : app}
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  webPage: { height: '100dvh' as DimensionValue, alignItems: 'center', backgroundColor: '#F4F8FA' },
  webApp: { flex: 1, width: '100%', maxWidth: 880, minHeight: 0, backgroundColor: '#FFFFFF' },
});

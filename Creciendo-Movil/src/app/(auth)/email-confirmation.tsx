import React from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ConfirmationStatus, EmailConfirmationScreenScreen } from '../../screens/session/EmailConfirmationScreenScreen';

export default function EmailConfirmationRoute() {
  const router = useRouter();
  const params = useLocalSearchParams<{ status?: ConfirmationStatus }>();

  return (
    <EmailConfirmationScreenScreen
      status={params.status || 'confirmed'}
      onNavigateSignIn={() => router.push('/(auth)/sign-in' as any)}
      onNavigateResend={() => router.push('/(auth)/sign-up' as any)}
    />
  );
}

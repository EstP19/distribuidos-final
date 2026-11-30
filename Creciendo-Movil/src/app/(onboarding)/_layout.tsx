import React from 'react';
import { Stack } from 'expo-router';
import { useSessionRouteAccess } from '../../modules/session/session-route-stack';

export default function OnboardingLayout() {
  const signedIn = useSessionRouteAccess();
  return <Stack screenOptions={{ headerShown: false }}>
    <Stack.Screen name="welcome" />
    <Stack.Protected guard={signedIn} redirectTo="/(onboarding)/welcome">
      <Stack.Screen name="country-of-care" />
      <Stack.Screen name="timezone" />
      <Stack.Screen name="consent" />
      <Stack.Screen name="privacy-consent" />
      <Stack.Screen name="care-space" />
      <Stack.Screen name="create-care-space" />
      <Stack.Screen name="guardian-relationship" />
      <Stack.Screen name="child-identity" />
      <Stack.Screen name="birth-date" />
      <Stack.Screen name="reference-sex" />
      <Stack.Screen name="prematurity" />
      <Stack.Screen name="gestational-age" />
      <Stack.Screen name="allergies" />
      <Stack.Screen name="review" />
      <Stack.Screen name="complete" />
      <Stack.Screen name="add-sibling" />
    </Stack.Protected>
  </Stack>;
}

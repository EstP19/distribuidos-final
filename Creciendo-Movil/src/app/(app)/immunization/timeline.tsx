import React from 'react';
import { useRouter } from 'expo-router';
import { ImmunizationTimelineScreenScreen } from '../../../screens/immunization/ImmunizationTimelineScreenScreen';

export default function ImmunizationTimelineRoute(): React.JSX.Element {
  const router = useRouter();

  return (
    <ImmunizationTimelineScreenScreen
      onNavigateToDoseDetail={(doseId) => router.push(`/(app)/immunization/doses/${doseId}` as any)}
    />
  );
}

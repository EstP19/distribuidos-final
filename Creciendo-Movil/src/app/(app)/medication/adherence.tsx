import React from 'react';
import { useRouter } from 'expo-router';
import { AdherenceScreenScreen } from '../../../screens/medication/AdherenceScreenScreen';

export default function MedicationAdherenceRoute(): React.JSX.Element {
  const router = useRouter();

  return (
    <AdherenceScreenScreen
      plans={[]}
      records={[]}
      onMarkTaken={() => {}}
      onOmit={() => {}}
      onPostpone={() => {}}
      onNewPlan={() => router.push('/(app)/medication/new/provenance' as any)}
    />
  );
}

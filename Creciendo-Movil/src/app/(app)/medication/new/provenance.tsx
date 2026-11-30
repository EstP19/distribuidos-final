import React from 'react';
import { useRouter } from 'expo-router';
import { ProvenanceScreenScreen } from '../../../../screens/medication/ProvenanceScreenScreen';

export default function MedicationProvenanceRoute(): React.JSX.Element {
  const router = useRouter();

  return (
    <ProvenanceScreenScreen
      onSelectProvenance={(provenance) =>
        router.push({
          pathname: '/medication/new/medicine' as any,
          params: { provenance },
        })
      }
      onCancel={() => router.back()}
    />
  );
}

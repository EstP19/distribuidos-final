import React from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MedicineConcentrationScreenScreen } from '../../../../screens/medication/MedicineConcentrationScreenScreen';

export default function MedicationMedicineRoute(): React.JSX.Element {
  const router = useRouter();
  const params = useLocalSearchParams<{ provenance?: string }>();

  return (
    <MedicineConcentrationScreenScreen
      onContinue={(medicineName, activeIngredient, concentration) =>
        router.push({
          pathname: '/medication/new/details' as any,
          params: {
            provenance: params.provenance,
            medicineName,
            activeIngredient,
            concentration,
          },
        })
      }
      onBack={() => router.back()}
    />
  );
}

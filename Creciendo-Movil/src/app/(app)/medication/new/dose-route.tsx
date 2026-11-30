import React from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { DoseRouteScreenScreen } from '../../../../screens/medication/DoseRouteScreenScreen';

export default function MedicationDoseRouteRoute(): React.JSX.Element {
  const router = useRouter();
  const params = useLocalSearchParams<{
    provenance?: string;
    medicineName?: string;
    activeIngredient?: string;
    concentration?: string;
  }>();

  return (
    <DoseRouteScreenScreen
      onContinue={(declaredQuantity, quantityUnit, route) =>
        router.push({
          pathname: '/medication/new/frequency' as any,
          params: {
            ...params,
            declaredQuantity: String(declaredQuantity),
            quantityUnit,
            route,
          },
        })
      }
      onBack={() => router.back()}
    />
  );
}

import React from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { FrequencyScheduleScreenScreen } from '../../../../screens/medication/FrequencyScheduleScreenScreen';

export default function MedicationScheduleRoute(): React.JSX.Element {
  const router = useRouter();
  const params = useLocalSearchParams<{
    provenance?: string;
    medicineName?: string;
    activeIngredient?: string;
    concentration?: string;
    declaredQuantity?: string;
    quantityUnit?: string;
    route?: string;
  }>();

  return (
    <FrequencyScheduleScreenScreen
      onContinue={(frequencyType, everyNHours, scheduleTimes) =>
        router.push({
          pathname: '/medication/new/dates-timezone' as any,
          params: {
            ...params,
            frequencyType,
            everyNHours: everyNHours ? String(everyNHours) : undefined,
            scheduleTimes: scheduleTimes ? JSON.stringify(scheduleTimes) : undefined,
          },
        })
      }
      onBack={() => router.back()}
    />
  );
}

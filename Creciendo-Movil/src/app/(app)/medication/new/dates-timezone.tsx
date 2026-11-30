import React from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { DatesTimezoneScreenScreen } from '../../../../screens/medication/DatesTimezoneScreenScreen';

export default function MedicationDatesTimezoneRoute(): React.JSX.Element {
  const router = useRouter();
  const params = useLocalSearchParams<{
    provenance?: string;
    medicineName?: string;
    activeIngredient?: string;
    concentration?: string;
    declaredQuantity?: string;
    quantityUnit?: string;
    route?: string;
    frequencyType?: string;
    everyNHours?: string;
    scheduleTimes?: string;
  }>();

  return (
    <DatesTimezoneScreenScreen
      onContinue={(startDate, endDate, timezone) =>
        router.push({
          pathname: '/medication/new/weight-freshness' as any,
          params: {
            ...params,
            startDate,
            endDate,
            timezone,
          },
        })
      }
      onBack={() => router.back()}
    />
  );
}

import React from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MeasurementContextScreenScreen } from '../../../../screens/growth/MeasurementContextScreenScreen';
import { AnthropometryMeasurement } from '../../../../modules/growth/growth-contracts';

export default function MeasurementContextRoute(): React.JSX.Element {
  const router = useRouter();
  const params = useLocalSearchParams<{
    type: string;
    value: string;
    unit: string;
    method?: string;
  }>();

  const handleContinue = (context: {
    measuredAt: string;
    source: AnthropometryMeasurement['source'];
    notes?: string;
  }) => {
    router.push({
      pathname: '/(app)/growth/new/review',
      params: {
        type: params.type,
        value: params.value,
        unit: params.unit,
        method: params.method,
        measuredAt: context.measuredAt,
        source: context.source,
        notes: context.notes,
      },
    } as any);
  };

  return <MeasurementContextScreenScreen onContinue={handleContinue} onBack={() => router.back()} />;
}

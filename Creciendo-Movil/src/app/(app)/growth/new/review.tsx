import React, { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MeasurementReviewScreenScreen } from '../../../../screens/growth/MeasurementReviewScreenScreen';
import { AnthropometryMeasurement } from '../../../../modules/growth/growth-contracts';
import { growthStore } from '../../../../modules/growth/growth-store';
import { getActiveChild } from '../../../../modules/platform/supabase-client';

export default function MeasurementReviewRoute(): React.JSX.Element {
  const router = useRouter();
  const activeChild = getActiveChild();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | undefined>();

  const params = useLocalSearchParams<{
    type: string;
    value: string;
    unit: string;
    method?: string;
    measuredAt: string;
    source: AnthropometryMeasurement['source'];
    notes?: string;
  }>();

  const value = params.value || '';

  const handleConfirm = async () => {
    setIsSubmitting(true);
    setErrorMessage(undefined);
    try {
      await growthStore.addMeasurement({
        measurementType: (params.type || 'WEIGHT') as AnthropometryMeasurement['measurementType'],
        value,
        unit: (params.unit || 'kg') as AnthropometryMeasurement['unit'],
        method: params.method as AnthropometryMeasurement['method'],
        measuredAt: params.measuredAt || new Date().toISOString(),
        source: params.source || 'GUARDIAN_OBSERVATION',
        notes: params.notes,
      });
      router.replace('/(app)/growth/history');
    } catch (err: any) {
      console.error('[MeasurementReviewRoute] Error al guardar medición:', err);
      setErrorMessage(err?.message || 'No se pudo registrar la medición. Conservamos los datos para reintentar.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <MeasurementReviewScreenScreen
      childName={activeChild?.name}
      measurementType={params.type || 'WEIGHT'}
      value={value}
      unit={params.unit || 'kg'}
      method={params.method}
      measuredAt={params.measuredAt || new Date().toISOString()}
      source={params.source || 'GUARDIAN_OBSERVATION'}
      notes={params.notes}
      isSubmitting={isSubmitting}
      errorMessage={errorMessage}
      onConfirm={handleConfirm}
      onBack={() => router.back()}
    />
  );
}

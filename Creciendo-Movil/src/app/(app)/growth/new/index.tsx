import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { UnifiedMeasurementScreen, UnifiedMeasurementData } from '../../../../screens/growth/UnifiedMeasurementScreen';
import { growthStore } from '../../../../modules/growth/growth-store';
import { getActiveChild } from '../../../../modules/platform/supabase-client';

export default function UnifiedNewMeasurementRoute(): React.JSX.Element {
  const router = useRouter();
  const activeChild = getActiveChild();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | undefined>();

  const handleSubmit = async (data: UnifiedMeasurementData) => {
    setIsSubmitting(true);
    setErrorMessage(undefined);

    try {
      const promises: Promise<unknown>[] = [];

      if (data.weight) {
        promises.push(
          growthStore.addMeasurement({
            measurementType: 'WEIGHT',
            value: data.weight.value,
            unit: data.weight.unit,
            measuredAt: data.measuredAt,
            source: data.source,
            notes: data.notes,
          })
        );
      }

      if (data.height) {
        promises.push(
          growthStore.addMeasurement({
            measurementType: 'LENGTH_HEIGHT',
            value: data.height.value,
            unit: data.height.unit,
            method: data.height.method,
            measuredAt: data.measuredAt,
            source: data.source,
            notes: data.notes,
          })
        );
      }

      if (data.headCircumference) {
        promises.push(
          growthStore.addMeasurement({
            measurementType: 'HEAD_CIRCUMFERENCE',
            value: data.headCircumference.value,
            unit: data.headCircumference.unit,
            measuredAt: data.measuredAt,
            source: data.source,
            notes: data.notes,
          })
        );
      }

      await Promise.all(promises);

      // Cargar el historial actualizado de Supabase
      void growthStore.loadFromSupabase(true);
      router.replace('/(app)/growth/history');
    } catch (err: any) {
      console.error('[UnifiedNewMeasurementRoute] Error al guardar:', err);
      setErrorMessage(err?.message || 'No se pudieron registrar las mediciones. Intenta nuevamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <UnifiedMeasurementScreen
      childName={activeChild?.name || 'Bebé'}
      isSubmitting={isSubmitting}
      errorMessage={errorMessage}
      onSubmit={handleSubmit}
      onBack={() => router.back()}
    />
  );
}

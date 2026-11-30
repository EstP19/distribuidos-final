import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { MeasurementHistoryScreenScreen } from '../../../screens/growth/MeasurementHistoryScreenScreen';
import { GrowthMeasurementType } from '../../../modules/growth/growth-contracts';
import { growthStore, useGrowthMeasurementsState } from '../../../modules/growth/growth-store';
import { getActiveChild } from '../../../modules/platform/supabase-client';

export default function GrowthHistoryRoute(): React.JSX.Element {
  const router = useRouter();
  const activeChild = getActiveChild();
  const [filter, setFilter] = useState<GrowthMeasurementType | 'ALL'>('ALL');
  const { measurements, status, errorCode } = useGrowthMeasurementsState();
  const loadError = status === 'error'
    ? errorCode === 'NOT_AUTHORIZED'
      ? 'No se pudo autorizar el contexto del niño activo.'
      : 'Verifica tu conexión e inténtalo de nuevo.'
    : undefined;

  return (
    <MeasurementHistoryScreenScreen
      measurements={measurements}
      childName={activeChild?.name || 'Bebé'}
      isLoading={status === 'loading'}
      loadError={loadError}
      activeFilter={filter}
      onSelectFilter={setFilter}
      onRefresh={() => { void growthStore.loadFromSupabase(true); }}
      onRetry={() => { void growthStore.loadFromSupabase(true); }}
      onBack={() => router.replace('/(app)/(tabs)' as any)}
      onNewMeasurement={() => router.push('/(app)/growth/new' as any)}
      onViewCharts={() => router.push('/(app)/growth/charts' as any)}
      onSelectMeasurement={(m) =>
        router.push({
          pathname: '/(app)/growth/measurements/[measurementId]',
          params: { measurementId: m.id },
        } as any)
      }
    />
  );
}

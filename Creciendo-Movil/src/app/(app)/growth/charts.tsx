import React from 'react';
import { GrowthChartScreenScreen } from '../../../screens/growth/GrowthChartScreenScreen';
import { useGrowthMeasurementsState } from '../../../modules/growth/growth-store';
import { getActiveChild } from '../../../modules/platform/supabase-client';

export default function GrowthChartsRoute(): React.JSX.Element {
  const { measurements, status, errorCode, summary } = useGrowthMeasurementsState();
  const activeChild = getActiveChild();
  const loadError = status === 'error'
    ? errorCode === 'NOT_AUTHORIZED'
      ? 'No se pudo autorizar el contexto del niño activo.'
      : 'Verifica tu conexión e inténtalo de nuevo.'
    : undefined;
  const summaryError = summary.status === 'error'
    ? summary.errorCode === 'NOT_AUTHORIZED'
      ? 'No se pudo autorizar el contexto del niño activo.'
      : 'Verifica tu conexión e inténtalo de nuevo.'
    : undefined;
  return <GrowthChartScreenScreen activeChildName={activeChild?.name} measurements={measurements} growthPoints={summary.points} summaryStatus={summary.status} summaryError={summaryError} loadError={loadError} />;
}

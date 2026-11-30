import React from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { DevelopmentObservation } from '../../../../modules/development/development-contracts';
import { ObservationDetailScreenScreen } from '../../../../screens/development/ObservationDetailScreenScreen';

export default function DevelopmentObservationDetailRoute(): React.JSX.Element {
  const router = useRouter();
  const params = useLocalSearchParams<{ observationId?: string }>();

  // Mock observation object for route rendering
  const mockObs: DevelopmentObservation = {
    id: params.observationId || 'obs_default',
    childId: 'ch_active',
    careSpaceId: 'cs_active',
    domain: 'GROSS_MOTOR',
    title: 'Observación de prueba',
    description: 'Descripción detallada de la observación registrada por el guardián.',
    observedAt: new Date().toISOString(),
    provenance: 'GUARDIAN_OBSERVATION',
    createdAt: new Date().toISOString(),
  };

  return (
    <ObservationDetailScreenScreen
      observation={mockObs}
      onEdit={() => router.push(`/(app)/development/observations/${params.observationId}/edit` as any)}
      onDelete={() => router.back()}
      onBack={() => router.back()}
    />
  );
}

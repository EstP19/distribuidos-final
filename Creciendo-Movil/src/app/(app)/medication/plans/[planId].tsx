import React from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MedicationPlan } from '../../../../modules/medication/medication-contracts';
import { PlanDetailScreenScreen } from '../../../../screens/medication/PlanDetailScreenScreen';

const samplePlan: MedicationPlan = {
  id: 'plan_1',
  childId: 'ch_1',
  careSpaceId: 'cs_1',
  medicineName: 'Acetaminofén Jabe',
  activeIngredient: 'Paracetamol',
  concentration: '120mg/5ml',
  declaredQuantity: 5,
  quantityUnit: 'ml',
  route: 'ORAL',
  frequencyType: 'EVERY_N_HOURS',
  everyNHours: 8,
  startDate: '2026-03-01T00:00:00Z',
  timezone: 'America/Bogota',
  provenance: 'PRESCRIPTION_TRANSCRIPTION',
  planState: 'ACTIVE',
  validationCode: 'VALID',
  instructions: 'Dar 5 ml cada 8 horas en caso de fiebre superior a 38°C.',
  createdAt: '2026-03-01T00:00:00Z',
};

export default function MedicationPlanDetailRoute(): React.JSX.Element {
  const router = useRouter();
  const { planId } = useLocalSearchParams<{ planId: string }>();

  return (
    <PlanDetailScreenScreen
      plan={{ ...samplePlan, id: planId || samplePlan.id }}
      onEditPlan={() => router.push('/medication/edit' as any)}
      onSuspendPlan={() => router.push('/medication/suspend' as any)}
      onViewProvenance={() => router.push('/medication/provenance' as any)}
    />
  );
}

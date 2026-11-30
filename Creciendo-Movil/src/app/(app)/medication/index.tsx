import React from 'react';
import { useRouter } from 'expo-router';
import { MedicationPlan } from '../../../modules/medication/medication-contracts';
import { PlanListScreenScreen } from '../../../screens/medication/PlanListScreenScreen';

const mockPlans: MedicationPlan[] = [
  {
    id: 'plan_1',
    childId: 'ch_1',
    careSpaceId: 'cs_1',
    medicineName: 'Acetaminofén Jarabe',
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
    createdAt: '2026-03-01T00:00:00Z',
  },
];

export default function MedicationListRoute(): React.JSX.Element {
  const router = useRouter();

  return (
    <PlanListScreenScreen
      plans={mockPlans}
      onSelectPlan={(plan) =>
        router.push({
          pathname: '/(app)/medication/plans/[planId]',
          params: { planId: plan.id },
        } as any)
      }
      onNewPlan={() => router.push('/(app)/medication/new/provenance' as any)}
      onAdherenceSchedule={() => router.push('/(app)/medication/adherence' as any)}
    />
  );
}

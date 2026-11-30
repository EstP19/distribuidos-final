import React, { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MedicationPlanDraft } from '../../../../modules/medication/plan-flow';
import { PlanReviewScreenScreen } from '../../../../screens/medication/PlanReviewScreenScreen';

export default function MedicationPlanReviewRoute(): React.JSX.Element {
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
    startDate?: string;
    endDate?: string;
    timezone?: string;
  }>();

  const [isSubmitting, setIsSubmitting] = useState(false);

  const draft: MedicationPlanDraft = {
    childId: 'ch_1',
    careSpaceId: 'cs_1',
    provenance: params.provenance as any,
    medicineName: params.medicineName,
    activeIngredient: params.activeIngredient,
    concentration: params.concentration,
    declaredQuantity: params.declaredQuantity ? parseFloat(params.declaredQuantity) : undefined,
    quantityUnit: params.quantityUnit,
    route: params.route as any,
    frequencyType: params.frequencyType as any,
    everyNHours: params.everyNHours ? parseInt(params.everyNHours, 10) : undefined,
    scheduleTimes: params.scheduleTimes ? JSON.parse(params.scheduleTimes) : undefined,
    startDate: params.startDate,
    endDate: params.endDate,
    timezone: params.timezone || 'America/Bogota',
  };

  const handleConfirm = async () => {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      router.replace('/(app)/medication' as any);
    }, 300);
  };

  return (
    <PlanReviewScreenScreen
      draft={draft}
      isSubmitting={isSubmitting}
      onConfirmPlan={handleConfirm}
      onBack={() => router.back()}
    />
  );
}

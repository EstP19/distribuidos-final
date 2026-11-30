import { AppAlert } from '@/ui/app-dialog-store';
import React from 'react';
import { useRouter } from 'expo-router';
import { ImmunizationOverviewScreenScreen } from '../../../screens/immunization/ImmunizationOverviewScreenScreen';
import { useImmunizationState } from '../../../modules/immunization/immunization-store';

export default function ImmunizationOverviewRoute(): React.JSX.Element {
  const router = useRouter();
  const { summary, isLoading, reload, recordDose } = useImmunizationState();

  return (
    <ImmunizationOverviewScreenScreen
      summary={summary}
      isLoading={isLoading}
      onRefresh={reload}
      onBack={() => router.replace('/(app)/(tabs)' as any)}
      onNavigateToAddDose={() => router.push('/(app)/immunization/new/vaccine' as any)}
      onQuickApplyDose={async (dose) => {
        try{await recordDose({
          doseId: dose.id,
          vaccineCode: dose.vaccineCode,
          doseNumber: dose.doseNumber,
          administeredAt: new Date().toISOString(),
        });}catch(error){AppAlert.alert('No se pudo guardar',error instanceof Error?error.message:'Reintenta.');}
      }}
    />
  );
}

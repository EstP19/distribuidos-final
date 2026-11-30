import { AppAlert } from '@/ui/app-dialog-store';
import React, { useState } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { AdministrationReviewScreenScreen } from '../../../../screens/immunization/AdministrationReviewScreenScreen';
import { immunizationStore } from '../../../../modules/immunization/immunization-store';
import { getActiveChild } from '../../../../modules/platform/supabase-client';

export default function AdministrationReviewRoute(): React.JSX.Element {
  const router = useRouter();
  const params = useLocalSearchParams();
  const activeChild = getActiveChild();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const vaccineCode = (params.vaccineCode as string) || 'BCG';
  const doseNumber = Number(params.doseNumber) || 1;
  const administeredAt = (params.administeredAt as string) || new Date().toISOString().slice(0, 10);
  const clinicLocation = params.clinicLocation as string | undefined;
  const lotNumber = params.lotNumber as string | undefined;
  const notes = params.notes as string | undefined;

  return (
    <AdministrationReviewScreenScreen
      childName={activeChild?.name || 'Mi Hijo(a)'}
      countryPackage="COLOMBIA_PAI"
      vaccineCode={vaccineCode}
      doseNumber={doseNumber}
      administeredAt={administeredAt}
      clinicLocation={clinicLocation}
      lotNumber={lotNumber}
      notes={notes}
      isSubmitting={isSubmitting}
      onConfirmSubmit={async () => {
        setIsSubmitting(true);
        try {
          await immunizationStore.recordDose({
            doseId: (params.doseId as string) || `CO-PAI-${vaccineCode}`,
            vaccineCode,
            doseNumber,
            administeredAt,
            clinicLocation,
            lotNumber,
            notes,
          });
          router.replace('/(app)/immunization' as any);
        } catch(error) {
          AppAlert.alert('No se pudo guardar',error instanceof Error?error.message:'Reintenta con los mismos datos.');
        } finally {
          setIsSubmitting(false);
        }
      }}
      onEditDetails={() => router.back()}
    />
  );
}

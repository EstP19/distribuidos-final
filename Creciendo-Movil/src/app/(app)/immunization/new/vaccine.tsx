import React from 'react';
import { useRouter } from 'expo-router';
import { VaccineSelectionScreenScreen } from '../../../../screens/immunization/VaccineSelectionScreenScreen';
import { CANONICAL_PAI_COLOMBIA, immunizationStore } from '../../../../modules/immunization/immunization-store';

export default function VaccineSelectionRoute(): React.JSX.Element {
  const router = useRouter();
  const summary = immunizationStore.getSummary();

  const candidates = CANONICAL_PAI_COLOMBIA.map((d) => {
    const doseStatus = summary.doses.find((sd) => sd.id === d.id);
    const isApplied = doseStatus?.statusCode === 'APPLIED';
    return {
      vaccineCode: d.vaccineCode,
      vaccineName: `${d.vaccineName} • ${d.ageLabel}`,
      doseNumber: d.doseNumber,
      targetAgeMonths: d.targetAgeMonths,
      doseId: d.id,
      isApplied,
      appliedDate: doseStatus?.appliedDate,
    };
  });

  return (
    <VaccineSelectionScreenScreen
      candidates={candidates}
      onSelectCandidate={(cand) =>
        router.push({
          pathname: '/(app)/immunization/new/details' as any,
          params: {
            doseId: (cand as any).doseId || `CO-PAI-${cand.vaccineCode}-${cand.doseNumber}`,
            vaccineCode: cand.vaccineCode,
            vaccineName: cand.vaccineName,
            doseNumber: String(cand.doseNumber),
          },
        })
      }
    />
  );
}

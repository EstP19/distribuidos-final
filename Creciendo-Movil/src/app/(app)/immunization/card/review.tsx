import React from 'react';
import { useRouter } from 'expo-router';
import { OcrVaccineReviewScreenScreen } from '../../../../screens/immunization/OcrVaccineReviewScreenScreen';

export default function OcrVaccineReviewRoute(): React.JSX.Element {
  const router = useRouter();

  return (
    <OcrVaccineReviewScreenScreen
      onConfirmCandidate={(cand) =>
        router.push({
          pathname: '/(app)/immunization/new/details' as any,
          params: {
            vaccineCode: cand.extractedVaccineCode || 'UNKNOWN',
            administeredAt: cand.detectedDate || '',
          },
        })
      }
      onFinishReview={() => router.replace('/(app)/immunization' as any)}
    />
  );
}

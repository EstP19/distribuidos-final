import React from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MilestoneSuggestion } from '../../../../modules/development/development-contracts';
import { MilestoneDetailScreenScreen } from '../../../../screens/development/MilestoneDetailScreenScreen';

export default function DevelopmentMilestoneDetailRoute(): React.JSX.Element {
  const router = useRouter();
  const params = useLocalSearchParams<{ milestoneId?: string }>();

  const mockMilestone: MilestoneSuggestion = {
    code: params.milestoneId || 'MS_DEFAULT',
    domain: 'GROSS_MOTOR',
    minAgeMonths: 2,
    maxAgeMonths: 4,
    title: 'Hito Educativo Sugerido',
    description: 'Descripción del comportamiento esperado en este rango de edad orientativo.',
    guidanceText: 'Promueva actividades de juego en el suelo con supervisión constante.',
    sourceVersion: 'v1.0.0-co',
  };

  return (
    <MilestoneDetailScreenScreen
      milestone={mockMilestone}
      onRecordObservation={(code) =>
        router.push({
          pathname: '/(app)/development/new/editor' as any,
          params: { milestoneCode: code, domain: mockMilestone.domain },
        })
      }
      onBack={() => router.back()}
    />
  );
}

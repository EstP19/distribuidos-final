import React from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { DevelopmentDomain } from '../../../../modules/development/development-contracts';
import { ObservationReviewScreenScreen } from '../../../../screens/development/ObservationReviewScreenScreen';

export default function DevelopmentReviewRoute(): React.JSX.Element {
  const router = useRouter();
  const params = useLocalSearchParams<{
    domain?: string;
    title?: string;
    description?: string;
    observedAt?: string;
    attachmentIds?: string;
  }>();

  const draft = {
    domain: (params.domain as DevelopmentDomain) || 'GROSS_MOTOR',
    title: params.title || '',
    description: params.description || '',
    observedAt: params.observedAt || new Date().toISOString().split('T')[0],
    attachmentIds: params.attachmentIds ? params.attachmentIds.split(',') : [],
  };

  const handleConfirmSave = () => {
    // Navigate back to development journal root
    router.replace('/(app)/development' as any);
  };

  return (
    <ObservationReviewScreenScreen
      draft={draft}
      onConfirmSave={handleConfirmSave}
      onBack={() => router.back()}
    />
  );
}

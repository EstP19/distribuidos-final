import React from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ObservationMediaScreenScreen } from '../../../../screens/development/ObservationMediaScreenScreen';

export default function DevelopmentAttachmentsRoute(): React.JSX.Element {
  const router = useRouter();
  const params = useLocalSearchParams<{
    domain?: string;
    title?: string;
    description?: string;
    observedAt?: string;
  }>();

  return (
    <ObservationMediaScreenScreen
      onContinue={(attachmentIds) =>
        router.push({
          pathname: '/(app)/development/new/review' as any,
          params: {
            domain: params.domain,
            title: params.title,
            description: params.description,
            observedAt: params.observedAt,
            attachmentIds: attachmentIds.join(','),
          },
        })
      }
      onBack={() => router.back()}
    />
  );
}

import React from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { DevelopmentDomain } from '../../../../modules/development/development-contracts';
import { ObservationEditorScreenScreen } from '../../../../screens/development/ObservationEditorScreenScreen';

export default function DevelopmentObservationEditorRoute(): React.JSX.Element {
  const router = useRouter();
  const params = useLocalSearchParams<{ domain?: string }>();
  const domain = (params.domain as DevelopmentDomain) || 'GROSS_MOTOR';

  return (
    <ObservationEditorScreenScreen
      initialDomain={domain}
      onSubmitObservation={(draft) =>
        router.push({
          pathname: '/(app)/development/new/media' as any,
          params: {
            domain: draft.domain,
            title: draft.title,
            description: draft.description,
            observedAt: draft.observedAt,
          },
        })
      }
      onBack={() => router.back()}
    />
  );
}

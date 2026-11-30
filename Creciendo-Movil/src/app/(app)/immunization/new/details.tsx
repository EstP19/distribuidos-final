import React from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { AdministrationDetailsScreenScreen } from '../../../../screens/immunization/AdministrationDetailsScreenScreen';

export default function AdministrationDetailsRoute(): React.JSX.Element {
  const router = useRouter();
  const params = useLocalSearchParams();

  return (
    <AdministrationDetailsScreenScreen
      onSubmitDetails={(data) =>
        router.push({
          pathname: '/(app)/immunization/new/review' as any,
          params: { ...params, ...data },
        })
      }
    />
  );
}

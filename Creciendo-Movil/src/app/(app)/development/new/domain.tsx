import React from 'react';
import { useRouter } from 'expo-router';
import { DomainScreenScreen } from '../../../../screens/development/DomainScreenScreen';

export default function DevelopmentDomainRoute(): React.JSX.Element {
  const router = useRouter();

  return (
    <DomainScreenScreen
      onSelectDomain={(domain) =>
        router.push({
          pathname: '/(app)/development/new/editor' as any,
          params: { domain },
        })
      }
      onBack={() => router.back()}
    />
  );
}

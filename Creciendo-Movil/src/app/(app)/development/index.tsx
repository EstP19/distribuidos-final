import React from 'react';
import { useRouter } from 'expo-router';
import { JournalScreenScreen } from '../../../screens/development/JournalScreenScreen';

export default function DevelopmentJournalRoute(): React.JSX.Element {
  const router = useRouter();

  return (
    <JournalScreenScreen
      observations={[]}
      onNewObservation={() => router.push('/(app)/development/new/domain' as any)}
      onSelectObservation={(id) => router.push(`/(app)/development/${id}` as any)}
    />
  );
}

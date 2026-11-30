import React from 'react';
import { useRouter } from 'expo-router';
import { NoChildScreenScreen } from '../../../screens/dashboard/NoChildScreenScreen';

export default function NoChildRoute() {
  const router = useRouter();

  return (
    <NoChildScreenScreen
      onAddChild={() => router.push('/(app)/children/new')}
    />
  );
}

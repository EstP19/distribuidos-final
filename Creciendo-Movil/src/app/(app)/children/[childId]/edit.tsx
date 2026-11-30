import React from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { getActiveChild } from '../../../../modules/platform/supabase-client';
import { EditChildScreenScreen } from '../../../../screens/onboarding/EditChildScreenScreen';

export default function EditChildRoute() {
  const router = useRouter();
  const { childId } = useLocalSearchParams<{ childId: string }>();
  const routeChildId = Array.isArray(childId) ? childId[0] : childId ?? '';
  const activeChild = getActiveChild();
  const isAuthorizedChild = Boolean(activeChild && activeChild.childId === routeChildId);

  return (
    <EditChildScreenScreen
      loadState={isAuthorizedChild ? 'ready' : 'empty'}
      initialProfile={isAuthorizedChild && activeChild ? {
        childId: activeChild.childId,
        childName: activeChild.name,
        birthDate: activeChild.birthDate,
        referenceSex: 'male',
      } : undefined}
      scope={isAuthorizedChild && activeChild ? {
        careSpaceId: activeChild.careSpaceId,
        childId: activeChild.childId,
      } : undefined}
      onCancel={() => router.back()}
    />
  );
}

import React from 'react';
import { ActivityIndicator } from 'react-native';
import { Redirect } from 'expo-router';
import { useActiveChild } from '../../../context/ActiveChildContext';

export default function NewChildRoute(): React.JSX.Element {
  const { activeChild, isLoading } = useActiveChild();
  if (isLoading) return <ActivityIndicator accessibilityLabel="Cargando espacio de cuidado" />;
  return <Redirect href={activeChild?.careSpaceId ? '/(onboarding)/add-sibling' : '/(onboarding)/country-of-care'} />;
}

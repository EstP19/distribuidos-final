import React from 'react';
import { Redirect } from 'expo-router';

export default function ImmunizationCardExportRoute(): React.JSX.Element {
  return <Redirect href="/(app)/(tabs)/vaccines" />;
}

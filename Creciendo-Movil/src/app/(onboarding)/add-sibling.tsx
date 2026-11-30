import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Text, Button } from '../../ui';
import { AddSiblingOnboardingScreen } from '../../screens/onboarding/AddSiblingOnboardingScreen';
import { CreciendoChildDirectoryClient, type ChildDirectoryItem } from '../../modules/dashboard/child-directory-client';
import { getActiveChild, getSupabaseClient, setActiveChild } from '../../modules/platform/supabase-client';
import { useActiveChild } from '../../context/ActiveChildContext';

export default function AddSiblingRoute() {
  const router = useRouter();
  const { refreshChildren } = useActiveChild();
  const [existingChild, setExistingChild] = React.useState<ChildDirectoryItem>();
  const [errorMessage, setErrorMessage] = React.useState<string>();
  const directoryClient = React.useMemo(() => new CreciendoChildDirectoryClient(), []);

  React.useEffect(() => {
    let mounted = true;
    const activeChildId = getActiveChild()?.childId;
    const timer = setTimeout(() => {
      void getSupabaseClient().restoreSession().then(() => directoryClient.list()).then((result) => {
        if (!mounted) return;
        if (result.status !== 'success') { setErrorMessage(result.message); return; }
        const active = result.children.find((child) => child.childId === activeChildId);
        if (!active) { setErrorMessage('No se encontró un espacio de cuidado autorizado para este alta.'); return; }
        setExistingChild(active);
      }).catch(() => { if (mounted) setErrorMessage('No se pudo cargar el espacio de cuidado. Intenta nuevamente.'); });
    }, 0);
    return () => { mounted = false; clearTimeout(timer); directoryClient.cancelPending(); };
  }, [directoryClient]);

  if (errorMessage) return <View style={styles.feedback}><Text accessibilityRole="alert">{errorMessage}</Text><Button onPress={() => router.back()} variant="outline">Volver</Button></View>;
  if (!existingChild) return <View style={styles.feedback}><ActivityIndicator accessibilityLabel="Cargando espacio de cuidado" /><Text>Cargando espacio de cuidado…</Text></View>;
  const session = getSupabaseClient().getSession();
  if (!session) return <View style={styles.feedback}><Text accessibilityRole="alert">La sesión ya no está disponible.</Text></View>;

  return <AddSiblingOnboardingScreen existingChild={existingChild} guardianId={session.guardianId} onCancel={() => router.back()} onCompleted={async (value) => {
    if (getSupabaseClient().getSession()?.guardianId !== session.guardianId) throw new Error('STALE');
    await refreshChildren(value.childId);
    if (getSupabaseClient().getSession()?.guardianId !== session.guardianId || getActiveChild()?.childId !== value.childId) throw new Error('STALE');
    setActiveChild({ childId: value.childId, name: value.childName, birthDate: value.birthDate, careSpaceName: value.careSpaceName, careSpaceId: value.careSpaceId, contextToken: value.contextToken });
    router.replace('/(app)/(tabs)' as never);
  }} />;
}

const styles = StyleSheet.create({ feedback: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 } });

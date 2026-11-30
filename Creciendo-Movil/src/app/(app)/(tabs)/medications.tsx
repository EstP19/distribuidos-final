import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { PlanListScreenScreen } from '../../../screens/medication/PlanListScreenScreen';
import { useCreciendoTheme } from '../../../ui/semantic-theme';
import { useActiveChild } from '../../../context/ActiveChildContext';
import { MedicationPlan } from '../../../modules/medication/medication-contracts';

export default function MedicationsTabRoute(): React.JSX.Element {
  const router = useRouter();
  const theme = useCreciendoTheme();
  const { activeChild } = useActiveChild();

  const plans = useMemo<MedicationPlan[]>(() => {
    // Si no hay niño activo o no tiene planes registrados, la lista es vacía
    if (!activeChild?.id) return [];
    return [];
  }, [activeChild?.id]);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <PlanListScreenScreen
        plans={plans}
        onSelectPlan={(plan) => router.push(`/(app)/medication/plans/${plan.id}` as any)}
        onNewPlan={() => router.push('/(app)/medication/new/provenance' as any)}
        onAdherenceSchedule={() => router.push('/(app)/medication/adherence' as any)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

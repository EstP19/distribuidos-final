import React from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, CardContent, Text, useCreciendoTheme, View } from '../../ui';
import { ActiveChildHeader } from '../../modules/dashboard/components/ActiveChildHeader';
import { ChildSummaryCard } from '../../modules/dashboard/components/ChildSummaryCard';
import { DevelopmentPreviewSection } from '../../modules/dashboard/components/DevelopmentPreviewSection';
import { GrowthPreviewSection } from '../../modules/dashboard/components/GrowthPreviewSection';
import { ImmunizationPreviewSection } from '../../modules/dashboard/components/ImmunizationPreviewSection';
import { MedicationPreviewSection } from '../../modules/dashboard/components/MedicationPreviewSection';
import { NextActionsSection } from '../../modules/dashboard/components/NextActionsSection';
import { NutritionPreviewSection } from '../../modules/dashboard/components/NutritionPreviewSection';
import type { DashboardProjection } from '../../modules/dashboard/dashboard-client';

export interface DashboardScreenScreenProps {
  projection?: DashboardProjection;
  careSpaceName?: string;
  isLoading?: boolean;
  errorMessage?: string;
  isRefreshing?: boolean;
  onRefresh?: () => void;
  onRetry?: () => void;
  onOpenChildSelector?: () => void;
  onNavigateToSection?: (section: string) => void;
}

export const DashboardScreenScreen: React.FC<DashboardScreenScreenProps> = ({ projection, careSpaceName, isLoading = false, errorMessage, isRefreshing = false, onRefresh, onRetry, onOpenChildSelector, onNavigateToSection }) => {
  const theme = useCreciendoTheme();
  return <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]} testID="dashboard-screen">
    <ActiveChildHeader childFirstName={projection?.childSummary.name} careSpaceName={careSpaceName} status={projection ? 'active' : 'empty'} onOpenSelector={onOpenChildSelector} />
    {isLoading ? <View style={styles.feedback}><ActivityIndicator color={theme.actionPrimary} accessibilityLabel="Cargando resumen" /><Text colorRole="muted">Cargando resumen…</Text></View> : errorMessage ? <View style={styles.feedback} accessibilityRole="alert"><Text colorRole="primary">{errorMessage}</Text><Pressable onPress={onRetry} accessibilityRole="button" accessibilityLabel="Reintentar carga del resumen" style={styles.retry}><Text colorRole="action">Reintentar</Text></Pressable></View> : !projection ? <View style={styles.feedback} testID="dashboard-empty-state"><Card><CardContent style={styles.emptyCard}><Text variant="titleMedium">No hay niño activo</Text><Text colorRole="muted" style={styles.center}>Selecciona un expediente autorizado para comenzar.</Text><Pressable onPress={onOpenChildSelector} accessibilityRole="button" accessibilityLabel="Seleccionar niño" style={styles.retry}><Text colorRole="action">Seleccionar niño</Text></Pressable></CardContent></Card></View> : <ScrollView style={styles.scroll} contentContainerStyle={styles.content} refreshControl={onRefresh ? <RefreshControl refreshing={isRefreshing} onRefresh={onRefresh} tintColor={theme.actionPrimary} /> : undefined}>
      <ChildSummaryCard childName={projection.childSummary.name} birthDate={projection.childSummary.birthDate} countryOfCare={projection.childSummary.countryOfCare} lastUpdatedAt={projection.fetchedAt} />
      <NextActionsSection actions={projection.nextActions} />
      <GrowthPreviewSection growthData={projection.growthPreview} onViewDetails={() => onNavigateToSection?.('growth')} />
      <ImmunizationPreviewSection immunizationData={{ pendingVaccinesCount: projection.immunizationPreview.pendingVaccinesCount, nextVaccineDate: projection.immunizationPreview.nextVaccineDate, countryOfCare: projection.childSummary.countryOfCare }} onViewSchedule={() => onNavigateToSection?.('immunization')} />
      <MedicationPreviewSection medicationData={projection.medicationPreview} onViewMedications={() => onNavigateToSection?.('medication')} />
      <DevelopmentPreviewSection developmentData={projection.developmentPreview} onViewDevelopment={() => onNavigateToSection?.('development')} />
      <NutritionPreviewSection nutritionData={projection.nutritionPreview} onViewNutrition={() => onNavigateToSection?.('nutrition')} />
      <Text variant="caption" colorRole="muted">Creciendo no emite diagnósticos médicos ni prescripciones. Los datos provienen del servicio autorizado.</Text>
    </ScrollView>}
  </SafeAreaView>;
};

const styles = StyleSheet.create({ safeArea: { flex: 1 }, scroll: { flex: 1 }, content: { padding: 20, gap: 8 }, feedback: { flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center', gap: 16 }, emptyCard: { alignItems: 'center', gap: 12 }, center: { textAlign: 'center' }, retry: { minHeight: 44, minWidth: 44, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 12 } });

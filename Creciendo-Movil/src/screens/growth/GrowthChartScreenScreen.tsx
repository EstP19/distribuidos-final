import React, { useState, useMemo, useCallback } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Button } from '../../ui/button';
import { Text } from '../../ui/text';
import { useCreciendoTheme } from '../../ui/semantic-theme';
import { AnthropometryMeasurement, BackendGrowthSummaryPoint, GrowthMeasurementType } from '../../modules/growth/growth-contracts';
import { GrowthChart } from '../../modules/growth/presentation/GrowthChart';

export interface GrowthChartScreenScreenProps {
  activeChildName?: string;
  childId?: string;
  measurements?: AnthropometryMeasurement[];
  growthPoints?: readonly BackendGrowthSummaryPoint[];
  summaryStatus?: 'idle' | 'loading' | 'ready' | 'unavailable' | 'error';
  summaryError?: string;
  loadError?: string;
}

export function GrowthChartScreenScreen({
  activeChildName,
  measurements = [],
  growthPoints = [],
  summaryStatus = 'unavailable',
  summaryError,
  loadError,
}: GrowthChartScreenScreenProps): React.JSX.Element {
  const theme = useCreciendoTheme();
  const [selectedMetric, setSelectedMetric] = useState<GrowthMeasurementType>('WEIGHT');

  const chronologicalMeasurements = useMemo(() => {
    return [...measurements].sort(
      (a, b) => new Date(a.measuredAt).getTime() - new Date(a.measuredAt).getTime()
    );
  }, [measurements]);

  const handleSelectWeight = useCallback(() => setSelectedMetric('WEIGHT'), []);
  const handleSelectLength = useCallback(() => setSelectedMetric('LENGTH_HEIGHT'), []);
  const handleSelectHead = useCallback(() => setSelectedMetric('HEAD_CIRCUMFERENCE'), []);

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]} contentContainerStyle={styles.content}>
      <View style={styles.headerBox}>
        <Text style={[styles.title, { color: theme.textPrimary }]} testID="growth-chart-screen-title">
          Gráficas de Crecimiento
        </Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Consulta el historial de mediciones y las evaluaciones disponibles del niño activo.
        </Text>
        {activeChildName && (
          <Text style={[styles.activeChild, { color: theme.actionPrimary }]} accessibilityLabel={`Niño activo: ${activeChildName}`}>
            Niño activo: {activeChildName}
          </Text>
        )}
      </View>

      {loadError && (
        <View style={styles.errorBox} testID="growth-chart-load-error" accessibilityRole="alert">
          <Text style={styles.errorTitle}>No se pudo cargar el historial</Text>
          <Text style={styles.errorText}>{loadError}</Text>
        </View>
      )}

      <View style={styles.tabBar} testID="metric-tab-bar">
        <Button
          testID="tab-weight"
          variant={selectedMetric === 'WEIGHT' ? 'default' : 'outline'}
          size="sm"
          style={[styles.tabBtn, selectedMetric === 'WEIGHT' && styles.tabBtnActive]}
          onPress={handleSelectWeight}
        >
          Peso
        </Button>
        <Button
          testID="tab-length-height"
          variant={selectedMetric === 'LENGTH_HEIGHT' ? 'default' : 'outline'}
          size="sm"
          style={[styles.tabBtn, selectedMetric === 'LENGTH_HEIGHT' && styles.tabBtnActive]}
          onPress={handleSelectLength}
        >
          Talla
        </Button>
        <Button
          testID="tab-head-circumference"
          variant={selectedMetric === 'HEAD_CIRCUMFERENCE' ? 'default' : 'outline'}
          size="sm"
          style={[styles.tabBtn, selectedMetric === 'HEAD_CIRCUMFERENCE' && styles.tabBtnActive]}
          onPress={handleSelectHead}
        >
          Perímetro
        </Button>
      </View>

      <View style={[styles.chartWrapper, { backgroundColor: theme.surface, borderColor: theme.cardBorder }]}>
        <GrowthChart
          activeChildName={activeChildName}
          metricType={selectedMetric}
          measurements={chronologicalMeasurements}
          growthPoints={growthPoints}
          summaryStatus={summaryStatus}
          summaryError={summaryError}
        />
      </View>

      <View style={[styles.interpretationCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 }}>
          <Feather name="info" size={14} color={theme.actionPrimary} />
          <Text style={[styles.interpretationTitle, { color: theme.textPrimary }]}>Evaluación clínica</Text>
        </View>
        <Text style={[styles.interpretationText, { color: theme.textSecondary }]}>
          Las evaluaciones disponibles acompañan las mediciones registradas. Este seguimiento no sustituye la consulta con un profesional de salud.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  content: {
    padding: 16,
    gap: 16,
    paddingBottom: 32,
  },
  headerBox: {
    gap: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 18,
  },
  tabBar: {
    flexDirection: 'row',
    gap: 8,
  },
  tabBtn: {
    flex: 1,
    borderRadius: 20,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  tabBtnActive: {
    backgroundColor: '#0284C7',
    borderColor: '#0284C7',
  },
  chartWrapper: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  interpretationCard: {
    backgroundColor: '#F0F9FF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    padding: 14,
    gap: 4,
  },
  interpretationTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0369A1',
  },
  interpretationText: {
    fontSize: 12,
    color: '#0C4A6E',
    lineHeight: 17,
  },
  activeChild: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0369A1',
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#FECACA',
    padding: 14,
    gap: 4,
  },
  errorTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#991B1B',
  },
  errorText: {
    fontSize: 12,
    color: '#7F1D1D',
    lineHeight: 17,
  },
});

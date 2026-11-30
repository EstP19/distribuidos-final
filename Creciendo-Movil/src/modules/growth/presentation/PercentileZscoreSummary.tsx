import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, CardContent } from '../../../ui/card';
import { Text } from '../../../ui/text';
import type { BackendGrowthSummaryPoint } from '../growth-contracts';

export interface PercentileZscoreSummaryProps {
  readonly activeChildName?: string;
  /** Point validated by the versioned backend contract; no local evaluation is accepted. */
  readonly point?: BackendGrowthSummaryPoint;
}

const INTERPRETATION_LABELS: Record<BackendGrowthSummaryPoint['interpretation'], string> = {
  within_expected: 'Dentro del intervalo esperado',
  review_required: 'Revisión requerida',
  urgent_review: 'Revisión urgente registrada',
  unavailable: 'Interpretación no disponible',
};

export function PercentileZscoreSummary({
  activeChildName,
  point,
}: PercentileZscoreSummaryProps): React.JSX.Element {
  if (!point) {
    return (
      <Card style={styles.card} testID="percentile-zscore-summary-unavailable" accessibilityRole="text">
        <CardContent style={styles.content}>
          {activeChildName && <Text style={styles.activeChild}>Niño activo: {activeChildName}</Text>}
          <Text style={styles.title}>Evaluación de crecimiento no disponible</Text>
          <Text style={styles.disclaimerText}>
            El servicio aún no cuenta con un paquete clínico aprobado. Tus mediciones permanecen disponibles sin interpretación clínica.
          </Text>
        </CardContent>
      </Card>
    );
  }

  const devOnly = point.provenance.referenceCode.startsWith('DEV_ONLY_');
  const interpretationLabel = INTERPRETATION_LABELS[point.interpretation];
  return (
    <Card style={styles.card} testID="percentile-zscore-summary">
      <CardContent style={styles.content}>
        {activeChildName && <Text style={styles.activeChild}>Niño activo: {activeChildName}</Text>}
        <View style={styles.headerRow}>
          <Text style={styles.title}>{devOnly ? 'Evaluación de crecimiento (DEV_ONLY local)' : 'Evaluación de crecimiento autorizada'}</Text>
          <View style={styles.standardBadge} testID="standard-badge">
            <Text style={styles.standardText}>{point.provenance.standardKey} {point.provenance.standardVersion}</Text>
          </View>
        </View>
        {devOnly && <Text style={styles.devOnlyBadge} testID="growth-dev-only-badge">Entorno local DEV_ONLY</Text>}

        <View style={styles.metricsGrid} accessibilityRole="text">
          <View style={styles.metricItem}>
            <Text style={styles.metricLabel}>Percentil</Text>
            <Text style={styles.metricValue} testID="percentile-badge-text">
              {point.percentile ?? 'No disponible'}
            </Text>
          </View>
          <View style={styles.metricItem}>
            <Text style={styles.metricLabel}>Puntaje Z (DE)</Text>
            <Text style={styles.metricValue} testID="zscore-val-text">
              {point.zScore ?? 'No disponible'}
            </Text>
          </View>
        </View>

        <View style={styles.categoryBadge} testID="category-badge">
          <Text style={styles.categoryText} testID="category-badge-text">{interpretationLabel}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Estado:</Text>
          <Text style={styles.detailValue}>{point.status}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Fecha:</Text>
          <Text style={styles.detailValue}>{point.occurredAt.substring(0, 10)}</Text>
        </View>
        <Text style={styles.disclaimerText}>
          Valores, estado, base de edad y fuente fueron entregados por el backend. Esta vista no calcula ni modifica resultados clínicos.
        </Text>
        <Text style={styles.sourceText}>Referencia: {point.provenance.referenceCode}</Text>
      </CardContent>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: 12 },
  content: { gap: 12 },
  activeChild: { color: '#0369A1', fontSize: 14, fontWeight: '700' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  title: { fontSize: 15, fontWeight: '700', color: '#0F172A', flex: 1 },
  standardBadge: { backgroundColor: '#F1F5F9', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4, maxWidth: '55%' },
  standardText: { fontSize: 11, fontWeight: '600', color: '#475569' },
  metricsGrid: { flexDirection: 'row', justifyContent: 'space-around', backgroundColor: '#F8FAFC', padding: 12, borderRadius: 8 },
  metricItem: { alignItems: 'center', gap: 4, minWidth: 100 },
  metricLabel: { fontSize: 12, color: '#64748B', fontWeight: '500' },
  metricValue: { fontSize: 20, fontWeight: '800', color: '#1E293B' },
  categoryBadge: { padding: 10, borderRadius: 6, backgroundColor: '#F0F9FF', alignItems: 'center' },
  categoryText: { fontSize: 13, fontWeight: '700', color: '#0369A1' },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  detailLabel: { fontSize: 12, color: '#64748B' },
  detailValue: { fontSize: 12, color: '#0F172A', fontWeight: '700' },
  disclaimerText: { fontSize: 11, color: '#64748B', lineHeight: 15 },
  sourceText: { fontSize: 11, color: '#0369A1', fontWeight: '600' },
  devOnlyBadge: { fontSize: 12, color: '#92400E', fontWeight: '700', backgroundColor: '#FEF3C7', paddingHorizontal: 8, paddingVertical: 5, borderRadius: 6, alignSelf: 'flex-start' },
});

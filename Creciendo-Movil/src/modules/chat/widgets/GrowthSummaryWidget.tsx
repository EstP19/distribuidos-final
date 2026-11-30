import React from 'react';
import { StyleSheet, View as RNView } from 'react-native';
import { Card, CardContent, Text, View } from '../../../ui';
import { registerWidgetPresenter } from './registry';

export interface GrowthPointItem {
  id?: string;
  occurredAt?: string;
  measurementType?: string;
  measurementLabel?: string;
  value?: string | number;
  unit?: string;
  indicator?: string;
  indicatorLabel?: string;
  status?: string;
  zScore?: string | null;
  percentile?: string | null;
  interpretation?: string;
  interpretationLabel?: string;
}

export interface GrowthSummaryPayload {
  childName?: string;
  title?: string;
  lastMeasuredDate?: string;
  cutoffAt?: string;
  weightKg?: number;
  heightCm?: number;
  headCircumferenceCm?: number;
  percentileSummary?: string;
  trend?: { text?: string };
  chart?: {
    points?: GrowthPointItem[];
  };
  table?: {
    rows?: GrowthPointItem[];
  };
  professionalReview?: {
    state: 'not_present' | 'present';
    text?: string | null;
  };
  fallbackText?: string;
}

export interface GrowthSummaryWidgetProps {
  name: string;
  version: string;
  payload: GrowthSummaryPayload;
}

export const GrowthSummaryWidget: React.FC<GrowthSummaryWidgetProps> = ({
  payload,
}) => {
  // Extraer puntos ya sea de la API v1 de Agent Trujillo o del formato simplificado
  const points = payload.chart?.points || payload.table?.rows || [];

  const weightPoint = points.find((p) => p.measurementType === 'weight');
  const heightPoint = points.find(
    (p) => p.measurementType === 'standing_height' || p.measurementType === 'recumbent_length'
  );
  const headPoint = points.find((p) => p.measurementType === 'head_circumference');

  const displayWeight = payload.weightKg !== undefined
    ? `${payload.weightKg} kg`
    : weightPoint?.value !== undefined
    ? `${weightPoint.value} ${weightPoint.unit || 'kg'}`
    : undefined;

  const displayHeight = payload.heightCm !== undefined
    ? `${payload.heightCm} cm`
    : heightPoint?.value !== undefined
    ? `${heightPoint.value} ${heightPoint.unit || 'cm'}`
    : undefined;

  const displayHead = payload.headCircumferenceCm !== undefined
    ? `${payload.headCircumferenceCm} cm`
    : headPoint?.value !== undefined
    ? `${headPoint.value} ${headPoint.unit || 'cm'}`
    : undefined;

  const titleText = payload.title || `Resumen de Crecimiento${payload.childName ? ` - ${payload.childName}` : ''}`;
  const rawDate = payload.lastMeasuredDate || payload.cutoffAt;
  const formattedDate = rawDate
    ? new Date(rawDate).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' })
    : undefined;

  const interpretations = points
    .filter((p) => p.interpretationLabel)
    .map((p) => `${p.indicatorLabel || p.measurementLabel}: ${p.interpretationLabel}${p.percentile ? ` (P${p.percentile})` : ''}`);

  const hasMetrics = displayWeight !== undefined || displayHeight !== undefined || displayHead !== undefined;

  return (
    <Card testID="growth-summary-widget" style={styles.card}>
      <CardContent style={styles.content}>
        <RNView style={styles.headerRow}>
          <Text variant="titleMedium" style={styles.title}>
            {`📊 ${titleText}`}
          </Text>
        </RNView>

        {formattedDate ? (
          <Text variant="caption" style={styles.dateLabel}>
            Fecha de referencia: {formattedDate}
          </Text>
        ) : null}

        {hasMetrics ? (
          <View style={styles.metricsGrid}>
            {displayWeight !== undefined ? (
              <View style={styles.metricBox}>
                <Text variant="caption" style={styles.metricCaption}>
                  Peso
                </Text>
                <Text variant="bodyLarge" style={styles.metricValue}>
                  {displayWeight}
                </Text>
                {weightPoint?.percentile ? (
                  <Text variant="caption" style={styles.subPercentile}>
                    P{weightPoint.percentile} {weightPoint.zScore ? `· Z:${weightPoint.zScore}` : ''}
                  </Text>
                ) : null}
              </View>
            ) : null}

            {displayHeight !== undefined ? (
              <View style={styles.metricBox}>
                <Text variant="caption" style={styles.metricCaption}>
                  Talla
                </Text>
                <Text variant="bodyLarge" style={styles.metricValue}>
                  {displayHeight}
                </Text>
                {heightPoint?.percentile ? (
                  <Text variant="caption" style={styles.subPercentile}>
                    P{heightPoint.percentile} {heightPoint.zScore ? `· Z:${heightPoint.zScore}` : ''}
                  </Text>
                ) : null}
              </View>
            ) : null}

            {displayHead !== undefined ? (
              <View style={styles.metricBox}>
                <Text variant="caption" style={styles.metricCaption}>
                  Perímetro C.
                </Text>
                <Text variant="bodyLarge" style={styles.metricValue}>
                  {displayHead}
                </Text>
                {headPoint?.percentile ? (
                  <Text variant="caption" style={styles.subPercentile}>
                    P{headPoint.percentile}
                  </Text>
                ) : null}
              </View>
            ) : null}
          </View>
        ) : null}

        {interpretations.length > 0 ? (
          <View style={styles.interpretationList}>
            {interpretations.map((text, idx) => (
              <View key={idx} style={styles.interpretationItem}>
                <Text variant="caption" style={styles.interpretationText}>
                  • {text}
                </Text>
              </View>
            ))}
          </View>
        ) : payload.percentileSummary ? (
          <View style={styles.percentileBanner}>
            <Text variant="caption" style={styles.percentileText}>
              📈 {payload.percentileSummary}
            </Text>
          </View>
        ) : null}

        {payload.trend?.text ? (
          <Text variant="caption" style={styles.trendText}>
            Tendencia: {payload.trend.text}
          </Text>
        ) : null}

        {payload.professionalReview?.state === 'present' && payload.professionalReview.text ? (
          <View style={styles.reviewBanner}>
            <Text variant="caption" style={styles.reviewText}>
              🩺 {payload.professionalReview.text}
            </Text>
          </View>
        ) : null}
      </CardContent>
    </Card>
  );
};

// Register under both canonical and legacy version strings
registerWidgetPresenter('growth_summary', '1.0.0', GrowthSummaryWidget as any);
registerWidgetPresenter('growth_summary', 'growth.summary.v1', GrowthSummaryWidget as any);
registerWidgetPresenter('growth.summary.v1', 'growth.summary.v1', GrowthSummaryWidget as any);

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#F0F9FF',
    borderColor: '#BAE6FD',
    marginVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
  },
  content: {
    padding: 12,
    gap: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    color: '#0369A1',
    fontWeight: '700',
    fontSize: 15,
  },
  dateLabel: {
    color: '#0284C7',
    fontSize: 12,
  },
  metricsGrid: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  metricBox: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 8,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0F2FE',
  },
  metricCaption: {
    color: '#64748B',
    fontSize: 11,
  },
  metricValue: {
    fontWeight: '700',
    color: '#0284C7',
    marginTop: 2,
  },
  subPercentile: {
    color: '#0369A1',
    fontSize: 10,
    marginTop: 2,
  },
  interpretationList: {
    backgroundColor: '#E0F2FE',
    padding: 8,
    borderRadius: 8,
    gap: 4,
  },
  interpretationItem: {
    flexDirection: 'row',
  },
  interpretationText: {
    color: '#0369A1',
    fontSize: 12,
  },
  percentileBanner: {
    backgroundColor: '#E0F2FE',
    padding: 6,
    borderRadius: 6,
  },
  percentileText: {
    color: '#0369A1',
    fontWeight: '500',
    fontSize: 12,
  },
  trendText: {
    color: '#475569',
    fontSize: 11,
    fontStyle: 'italic',
  },
  reviewBanner: {
    backgroundColor: '#FEF3C7',
    borderColor: '#FDE68A',
    borderWidth: 1,
    padding: 8,
    borderRadius: 8,
    marginTop: 2,
  },
  reviewText: {
    color: '#92400E',
    fontSize: 12,
    lineHeight: 16,
  },
});

import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Card, CardContent, Text, useCreciendoTheme, View } from '../../../ui';

export interface GrowthPreviewData {
  lastWeightKg?: number;
  lastHeightCm?: number;
  measuredAt?: string;
}

export interface GrowthPreviewSectionProps {
  growthData?: GrowthPreviewData;
  onViewDetails?: () => void;
}

export const GrowthPreviewSection: React.FC<GrowthPreviewSectionProps> = ({
  growthData,
  onViewDetails,
}) => {
  const theme = useCreciendoTheme();
  return (
    <Card style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]} testID="growth-preview-section">
      <CardContent style={styles.cardContent}>
        <View style={styles.headerRow}>
          <Text variant="bodyLarge" style={styles.sectionHeader}>
            📈 Crecimiento
          </Text>
          {onViewDetails && (
            <Pressable
              onPress={onViewDetails}
              accessibilityRole="button"
              accessibilityLabel="Ver gráficas de crecimiento"
              style={styles.detailButton}
              testID="view-growth-details-button"
            >
              <Text variant="caption" colorRole="action" style={styles.detailText}>
                Ver Curvas
              </Text>
            </Pressable>
          )}
        </View>

        {growthData?.lastWeightKg != null || growthData?.lastHeightCm != null ? (
          <View style={styles.dataGrid}>
            {growthData.lastWeightKg != null && (
              <View style={styles.metricItem}>
                <Text variant="caption" colorRole="muted">
                  Peso
                </Text>
                <Text variant="titleMedium" colorRole="action" style={styles.metricValue}>
                  {growthData.lastWeightKg} kg
                </Text>
              </View>
            )}

            {growthData.lastHeightCm != null && (
              <View style={styles.metricItem}>
                <Text variant="caption" colorRole="muted">
                  Talla / Estatura
                </Text>
                <Text variant="titleMedium" colorRole="action" style={styles.metricValue}>
                  {growthData.lastHeightCm} cm
                </Text>
              </View>
            )}
          </View>
        ) : (
          <Text variant="caption" colorRole="muted">
            No hay mediciones recientes registradas.
          </Text>
        )}

        {growthData?.measuredAt && (
          <Text variant="caption" colorRole="muted" style={styles.dateText}>
            Último registro: {growthData.measuredAt}
          </Text>
        )}
      </CardContent>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
  },
  cardContent: {
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionHeader: {
    fontWeight: '700',
  },
  dataGrid: {
    flexDirection: 'row',
    gap: 24,
  },
  metricItem: {
    gap: 2,
  },
  metricValue: {
    fontWeight: '700',
  },
  detailButton: { minHeight: 44, minWidth: 44, justifyContent: 'center', alignItems: 'flex-end' },
  detailText: { textDecorationLine: 'underline' },
  dateText: {
    marginTop: 4,
  },
});

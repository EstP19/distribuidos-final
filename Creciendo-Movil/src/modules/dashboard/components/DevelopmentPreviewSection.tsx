import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Card, CardContent, Text, useCreciendoTheme, View } from '../../../ui';

export interface DevelopmentPreviewData {
  recentObservationsCount?: number;
}

export interface DevelopmentPreviewSectionProps {
  developmentData?: DevelopmentPreviewData;
  onViewDevelopment?: () => void;
}

export const DevelopmentPreviewSection: React.FC<DevelopmentPreviewSectionProps> = ({
  developmentData,
  onViewDevelopment,
}) => {
  const theme = useCreciendoTheme();
  const { recentObservationsCount } = developmentData ?? {};

  return (
    <Card style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]} testID="development-preview-section">
      <CardContent style={styles.cardContent}>
        <View style={styles.headerRow}>
          <Text variant="bodyLarge" style={styles.sectionHeader}>
            🧠 Desarrollo y Hitos
          </Text>
          {onViewDevelopment && (
            <Pressable
              onPress={onViewDevelopment}
              accessibilityRole="button"
              accessibilityLabel="Ver observaciones del desarrollo"
              style={styles.detailButton}
              testID="view-development-button"
            >
              <Text variant="caption" colorRole="action">
                Ver Hitos
              </Text>
            </Pressable>
          )}
        </View>

        <Text variant="bodyMedium" style={styles.statusText}>
          {recentObservationsCount === undefined ? 'No hay datos de desarrollo disponibles.' : `Observaciones del cuidador registradas: ${recentObservationsCount}.`}
        </Text>

        <Text variant="caption" colorRole="muted">
          ℹ️ Las observaciones del cuidador son informativas y no constituyen evaluación EAD-3 ni diagnóstico.
        </Text>
      </CardContent>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
  },
  cardContent: {
    gap: 8,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionHeader: {
    fontWeight: '700',
  },
  statusText: {
  },
  detailButton: { minHeight: 44, minWidth: 44, justifyContent: 'center', alignItems: 'flex-end' },
});

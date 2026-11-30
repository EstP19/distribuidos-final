import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Card, CardContent, Text, useCreciendoTheme, View } from '../../../ui';

export interface NutritionPreviewData {
  ageStage?: string;
}

export interface NutritionPreviewSectionProps {
  nutritionData?: NutritionPreviewData;
  onViewNutrition?: () => void;
}

export const NutritionPreviewSection: React.FC<NutritionPreviewSectionProps> = ({
  nutritionData,
  onViewNutrition,
}) => {
  const theme = useCreciendoTheme();
  const { ageStage } = nutritionData ?? {};

  return (
    <Card style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]} testID="nutrition-preview-section">
      <CardContent style={styles.cardContent}>
        <View style={styles.headerRow}>
          <Text variant="bodyLarge" style={styles.sectionHeader}>
            🍏 Alimentación y Nutrición
          </Text>
          {onViewNutrition && (
            <Pressable
              onPress={onViewNutrition}
              accessibilityRole="button"
              accessibilityLabel="Ver guías de nutrición"
              style={styles.detailButton}
              testID="view-nutrition-button"
            >
              <Text variant="caption" colorRole="action">
                Ver Guías
              </Text>
            </Pressable>
          )}
        </View>

        <Text variant="bodyMedium" style={styles.statusText}>
          {ageStage ? <>Etapa informada: <Text variant="bodyMedium" style={styles.bold}>{ageStage}</Text></> : 'No hay datos de nutrición disponibles.'}
        </Text>

        <Text variant="caption" colorRole="muted">
          ℹ️ Orientación basada en edad. Consulta siempre con tu pediatra antes de introducir alimentos con potencial alergénico.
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
  bold: {
    fontWeight: '600',
  },
  detailButton: { minHeight: 44, minWidth: 44, justifyContent: 'center', alignItems: 'flex-end' },
});

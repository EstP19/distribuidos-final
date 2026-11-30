import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Card, CardContent, Text, useCreciendoTheme, View } from '../../../ui';

export interface MedicationPreviewData {
  activeMedicationsCount?: number;
  nextDoseTime?: string;
}

export interface MedicationPreviewSectionProps {
  medicationData?: MedicationPreviewData;
  onViewMedications?: () => void;
}

export const MedicationPreviewSection: React.FC<MedicationPreviewSectionProps> = ({
  medicationData,
  onViewMedications,
}) => {
  const theme = useCreciendoTheme();
  const { activeMedicationsCount, nextDoseTime } = medicationData ?? {};

  return (
    <Card style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]} testID="medication-preview-section">
      <CardContent style={styles.cardContent}>
        <View style={styles.headerRow}>
          <Text variant="bodyLarge" style={styles.sectionHeader}>
            💊 Medicamentos y Recordatorios
          </Text>
          {onViewMedications && (
            <Pressable
              onPress={onViewMedications}
              accessibilityRole="button"
              accessibilityLabel="Ver registro de medicamentos"
              style={styles.detailButton}
              testID="view-medications-button"
            >
              <Text variant="caption" colorRole="action">
                Ver Planes
              </Text>
            </Pressable>
          )}
        </View>

        <Text variant="bodyMedium" style={styles.statusText}>
          {activeMedicationsCount === undefined ? 'No hay datos de medicación disponibles.' : `Planes activos registrados: ${activeMedicationsCount}.`}
        </Text>

        {nextDoseTime && activeMedicationsCount !== undefined && activeMedicationsCount > 0 && (
          <Text variant="caption" colorRole="muted">
            Próxima toma programada: {nextDoseTime}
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

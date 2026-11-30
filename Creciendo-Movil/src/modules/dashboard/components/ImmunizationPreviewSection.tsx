import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { Card, CardContent, Text, useCreciendoTheme, View } from '../../../ui';

export interface ImmunizationPreviewData {
  pendingVaccinesCount?: number;
  nextVaccineDate?: string;
  countryOfCare?: 'CO' | 'US';
}

export interface ImmunizationPreviewSectionProps {
  immunizationData?: ImmunizationPreviewData;
  onViewSchedule?: () => void;
}

export const ImmunizationPreviewSection: React.FC<ImmunizationPreviewSectionProps> = ({
  immunizationData,
  onViewSchedule,
}) => {
  const theme = useCreciendoTheme();
  const { pendingVaccinesCount, nextVaccineDate, countryOfCare } = immunizationData ?? {};
  const countrySchedule = countryOfCare === 'CO' ? 'PAI' : countryOfCare === 'US' ? 'ACIP' : undefined;

  return (
    <Card style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.border }]} testID="immunization-preview-section">
      <CardContent style={styles.cardContent}>
        <View style={styles.headerRow}>
          <Text variant="bodyLarge" style={styles.sectionHeader}>
            💉 Vacunación{countrySchedule ? ` (${countrySchedule})` : ''}
          </Text>
          {onViewSchedule && (
            <Pressable
              onPress={onViewSchedule}
              accessibilityRole="button"
              accessibilityLabel="Ver carné de vacunación completo"
              style={styles.detailButton}
              testID="view-immunization-schedule-button"
            >
              <Text variant="caption" colorRole="action">
                Ver Carné
              </Text>
            </Pressable>
          )}
        </View>

        <View style={styles.infoRow}>
          <Text variant="bodyMedium" style={styles.statusText}>
            {pendingVaccinesCount === undefined ? 'No hay datos de vacunación disponibles.' : `Pendientes registradas: ${pendingVaccinesCount}.`}
          </Text>
        </View>

        {nextVaccineDate && pendingVaccinesCount !== undefined && pendingVaccinesCount > 0 && (
          <Text variant="caption" colorRole="muted">
            Próxima dosis sugerida: {nextVaccineDate}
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
  infoRow: {
    paddingVertical: 2,
  },
  statusText: {
  },
  detailButton: { minHeight: 44, minWidth: 44, justifyContent: 'center', alignItems: 'flex-end' },
});

import React from 'react';
import { StyleSheet } from 'react-native';
import { Card, CardContent, Text, View } from '../../../ui';
import { registerWidgetPresenter } from './registry';

export interface MedicationPreviewPayload {
  medicationName?: string;
  doseText?: string;
  instructions?: string;
  source?: string;
}

export interface MedicationPreviewWidgetProps {
  name: string;
  version: string;
  payload: MedicationPreviewPayload;
}

export const MedicationPreviewWidget: React.FC<MedicationPreviewWidgetProps> = ({
  payload,
}) => {
  return (
    <Card testID="medication-preview-widget" style={styles.card}>
      <CardContent style={styles.content}>
        <Text variant="titleMedium" style={styles.title}>
          💊 Vista Previa de Recordatorio de Medicación
        </Text>

        {payload.medicationName ? (
          <Text variant="bodyLarge" style={styles.medicationName}>
            {payload.medicationName}
          </Text>
        ) : null}

        {payload.doseText ? (
          <Text variant="bodyMedium" style={styles.doseText}>
            {`Dosis: ${payload.doseText}`}
          </Text>
        ) : null}

        {payload.instructions ? (
          <Text variant="caption" colorRole="muted">
            {`Indicaciones: ${payload.instructions}`}
          </Text>
        ) : null}

        {payload.source ? (
          <Text variant="caption" colorRole="muted">
            {`Fuente: ${payload.source}`}
          </Text>
        ) : null}

        <View style={styles.warningBanner}>
          <Text variant="caption" style={styles.warningText}>
            ⚠️ Creciendo no prescribe ni calcula dosis. Consulte siempre con su pediatra antes de administrar cualquier medicamento.
          </Text>
        </View>
      </CardContent>
    </Card>
  );
};

// Register in widget registry
registerWidgetPresenter('medication_schedule_preview', '1.0.0', MedicationPreviewWidget as any);
registerWidgetPresenter('medication_schedule_preview', 'medication.schedule-preview.v1', MedicationPreviewWidget as any);
registerWidgetPresenter('medication.schedule-preview.v1', 'medication.schedule-preview.v1', MedicationPreviewWidget as any);

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FAF5FF',
    borderColor: '#E9D5FF',
    marginVertical: 4,
    borderRadius: 12,
  },
  content: {
    padding: 12,
    gap: 6,
  },
  title: {
    color: '#7E22CE',
    fontWeight: '600',
  },
  medicationName: {
    fontWeight: '700',
    color: '#6B21A8',
  },
  doseText: {
    color: '#581C87',
  },
  warningBanner: {
    backgroundColor: '#F3E8FF',
    padding: 8,
    borderRadius: 6,
    marginTop: 4,
  },
  warningText: {
    color: '#6B21A8',
    fontSize: 11,
  },
});

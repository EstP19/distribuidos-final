import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '../../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Text } from '../../ui/text';
import { AnthropometryMeasurement } from '../../modules/growth/growth-contracts';

export interface MeasurementReviewScreenScreenProps {
  childName?: string;
  measurementType: string;
  value: string | number;
  unit: string;
  method?: string;
  measuredAt: string;
  source: AnthropometryMeasurement['source'];
  notes?: string;
  isSubmitting?: boolean;
  errorMessage?: string;
  onConfirm: () => void;
  onBack?: () => void;
}

export function MeasurementReviewScreenScreen({
  childName = 'No hay niño activo',
  measurementType,
  value,
  unit,
  method,
  measuredAt,
  source,
  notes,
  isSubmitting = false,
  errorMessage,
  onConfirm,
  onBack,
}: MeasurementReviewScreenScreenProps): React.JSX.Element {
  const formatTypeLabel = (type: string) => {
    switch (type) {
      case 'WEIGHT':
        return 'Peso corporal';
      case 'LENGTH_HEIGHT':
        return 'Talla / Estatura';
      case 'HEAD_CIRCUMFERENCE':
        return 'Perímetro cefálico';
      default:
        return type;
    }
  };

  const formatSourceLabel = (src: AnthropometryMeasurement['source']) => {
    switch (src) {
      case 'GUARDIAN_OBSERVATION':
        return 'Observación del cuidador';
      case 'CLINICIAN_ENTRY':
        return 'Registro médico / profesional';
      case 'DEVICE_SYNC':
        return 'Sincronización de dispositivo';
      default:
        return src;
    }
  };

  return (
    <View style={styles.container} testID="measurement-review-screen">
      <Card style={styles.card}>
        <CardHeader>
          <CardTitle>Confirmar Registro de Medición</CardTitle>
        </CardHeader>
        <CardContent style={styles.content}>
          <Text style={styles.subtitle}>
            Revisa los detalles antes de enviar la observación para la evaluación de crecimiento.
          </Text>

          <View style={styles.summaryList}>
            <View style={styles.summaryRow}>
              <Text style={styles.label}>Niño(a):</Text>
              <Text style={styles.value} testID="review-child-name">{childName}</Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.label}>Tipo de Medición:</Text>
              <Text style={styles.value} testID="review-metric-type">{formatTypeLabel(measurementType)}</Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.label}>Valor Registrado:</Text>
              <Text style={styles.value} testID="review-value">{value} {unit}</Text>
            </View>

            {method && (
              <View style={styles.summaryRow}>
                <Text style={styles.label}>Método / Posición:</Text>
                <Text style={styles.value} testID="review-method">{method}</Text>
              </View>
            )}

            <View style={styles.summaryRow}>
              <Text style={styles.label}>Fecha:</Text>
              <Text style={styles.value} testID="review-date">{measuredAt.substring(0, 10)}</Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.label}>Origen:</Text>
              <Text style={styles.value} testID="review-source">{formatSourceLabel(source)}</Text>
            </View>

            {notes && (
              <View style={styles.summaryRow}>
                <Text style={styles.label}>Notas:</Text>
                <Text style={styles.value} testID="review-notes">{notes}</Text>
              </View>
            )}
          </View>

          <View style={styles.noticeBox}>
            <Text style={styles.noticeText}>
              Esta medición quedará registrada como una observación de seguimiento. No constituye un diagnóstico médico.
            </Text>
          </View>

          {errorMessage && (
            <View style={styles.errorBox} testID="measurement-submit-error" accessibilityRole="alert">
              <Text style={styles.errorTitle}>No se pudo guardar</Text>
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          )}

          <View style={styles.actions}>
            {onBack && (
              <Button testID="back-btn" variant="outline" onPress={onBack} disabled={isSubmitting}>
                Atrás
              </Button>
            )}
            <Button
              testID="confirm-submit-btn"
              variant="default"
              onPress={onConfirm}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Guardando...' : 'Confirmar y Guardar'}
            </Button>
          </View>
        </CardContent>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
  },
  card: {
    padding: 16,
  },
  content: {
    gap: 16,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  summaryList: {
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 12,
    gap: 10,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: 14,
    color: '#475569',
    fontWeight: '500',
  },
  value: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  noticeBox: {
    backgroundColor: '#EFF6FF',
    padding: 12,
    borderRadius: 8,
  },
  noticeText: {
    fontSize: 12,
    color: '#1E40AF',
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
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
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 8,
  },
});

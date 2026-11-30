import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '../../../ui/button';
import { Card, CardContent } from '../../../ui/card';
import { Text } from '../../../ui/text';

export interface ChildWeightReference {
  value: number; // e.g. 10.2
  unit: string; // e.g. 'kg'
  measuredAt: string; // ISO string
  isStale: boolean; // e.g. older than 30 days
  daysOld: number;
}

export interface WeightFreshnessProps {
  weightRef?: ChildWeightReference | null;
  onUpdateWeight?: () => void;
}

export function WeightFreshness({
  weightRef,
  onUpdateWeight,
}: WeightFreshnessProps): React.JSX.Element {
  if (!weightRef) {
    return (
      <Card style={[styles.card, styles.cardMissing]} testID="weight-freshness-missing">
        <CardContent style={styles.cardContent}>
          <Text style={styles.titleMissing}>Sin Registro Reciente de Peso</Text>
          <Text style={styles.messageText}>
            No se encontró una medición de peso registrada para este perfil de niño(a). Creciendo no adivina el peso para validar dosis.
          </Text>

          {onUpdateWeight ? (
            <Button testID="update-weight-btn" variant="outline" onPress={onUpdateWeight}>
              + Registrar Peso Actual
            </Button>
          ) : null}
        </CardContent>
      </Card>
    );
  }

  if (weightRef.isStale) {
    return (
      <Card style={[styles.card, styles.cardStale]} testID="weight-freshness-stale">
        <CardContent style={styles.cardContent}>
          <View style={styles.headerRow}>
            <Text style={styles.titleStale}>Peso Antiguo / Desactualizado</Text>
            <View style={styles.badgeStale}>
              <Text style={styles.badgeText}>Hace {weightRef.daysOld} días</Text>
            </View>
          </View>

          <Text style={styles.fieldLabel}>
            Último peso registrado:{' '}
            <Text style={styles.fieldValue}>
              {weightRef.value} {weightRef.unit}
            </Text>
          </Text>

          <Text style={styles.messageText}>
            En niños en crecimiento, el peso cambia rápidamente. Actualice el peso antes de verificar concentraciones.
          </Text>

          {onUpdateWeight ? (
            <Button testID="update-weight-btn" variant="outline" onPress={onUpdateWeight}>
              Actualizar Peso Ahora
            </Button>
          ) : null}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card style={[styles.card, styles.cardValid]} testID="weight-freshness-valid">
      <CardContent style={styles.cardContent}>
        <View style={styles.headerRow}>
          <Text style={styles.titleValid}>Peso de Referencia Actualizado</Text>
          <View style={styles.badgeValid}>
            <Text style={styles.badgeText}>Hace {weightRef.daysOld} días</Text>
          </View>
        </View>

        <Text style={styles.fieldLabel}>
          Peso registrado:{' '}
          <Text style={styles.fieldValue}>
            {weightRef.value} {weightRef.unit}
          </Text>
        </Text>
        <Text style={styles.dateLabel}>Medido el: {weightRef.measuredAt.split('T')[0]}</Text>
      </CardContent>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
    borderWidth: 1,
    borderRadius: 12,
  },
  cardValid: {
    backgroundColor: '#F0FDF4',
    borderColor: '#86EFAC',
  },
  cardStale: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
  },
  cardMissing: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FCA5A5',
  },
  cardContent: {
    padding: 16,
    gap: 8,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  titleValid: {
    fontSize: 15,
    fontWeight: '700',
    color: '#166534',
  },
  titleStale: {
    fontSize: 15,
    fontWeight: '700',
    color: '#92400E',
  },
  titleMissing: {
    fontSize: 15,
    fontWeight: '700',
    color: '#991B1B',
  },
  badgeValid: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgeStale: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#374151',
  },
  fieldLabel: {
    fontSize: 13,
    color: '#4B5563',
  },
  fieldValue: {
    fontWeight: '800',
    color: '#1F2937',
  },
  dateLabel: {
    fontSize: 11,
    color: '#6B7280',
  },
  messageText: {
    fontSize: 12,
    color: '#4B5563',
    lineHeight: 16,
  },
});

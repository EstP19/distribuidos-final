import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Button } from '../../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Text } from '../../ui/text';
import { GrowthMeasurementType } from '../../modules/growth/growth-contracts';

export interface MeasurementTypeScreenScreenProps {
  onSelectType: (type: GrowthMeasurementType) => void;
  onCancel?: () => void;
}

export function MeasurementTypeScreenScreen({
  onSelectType,
  onCancel,
}: MeasurementTypeScreenScreenProps): React.JSX.Element {
  return (
    <View style={styles.container} testID="measurement-type-screen">
      <Card style={styles.card}>
        <CardHeader>
          <CardTitle>Selecciona el tipo de medición</CardTitle>
        </CardHeader>
        <CardContent style={styles.content}>
          <Text style={styles.subtitle}>
            Elige la métrica de crecimiento que deseas registrar para la evaluación.
          </Text>

          <View style={styles.optionsList}>
            <Button
              testID="select-weight-btn"
              variant="default"
              style={styles.optionBtn}
              onPress={() => onSelectType('WEIGHT')}
            >
              Peso (kg)
            </Button>

            <Button
              testID="select-length-btn"
              variant="secondary"
              style={styles.optionBtn}
              onPress={() => onSelectType('LENGTH_HEIGHT')}
            >
              Talla / Estatura (cm)
            </Button>

            <Button
              testID="select-head-btn"
              variant="outline"
              style={styles.optionBtn}
              onPress={() => onSelectType('HEAD_CIRCUMFERENCE')}
            >
              Perímetro Cefálico (cm)
            </Button>
          </View>

          {onCancel && (
            <Button
              testID="cancel-btn"
              variant="ghost"
              style={styles.cancelBtn}
              onPress={onCancel}
            >
              Cancelar
            </Button>
          )}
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
  optionsList: {
    gap: 12,
    marginTop: 8,
  },
  optionBtn: {
    minHeight: 48,
  },
  cancelBtn: {
    marginTop: 8,
  },
});

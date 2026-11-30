import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { Button } from '../../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Input } from '../../ui/input';
import { Text } from '../../ui/text';
import { MeasurementUnit } from '../../modules/growth/growth-contracts';

export interface WeightScreenScreenProps {
  onContinue: (value: string, unit: MeasurementUnit) => void;
  onBack?: () => void;
}

export function WeightScreenScreen({
  onContinue,
  onBack,
}: WeightScreenScreenProps): React.JSX.Element {
  const [valueStr, setValueStr] = useState('');
  const [unit, setUnit] = useState<MeasurementUnit>('kg');
  const [error, setError] = useState<string | undefined>();

  const handleContinue = () => {
    const normalized = valueStr.trim().replace(',', '.');
    const val = Number(normalized);
    const maximum = unit === 'g' ? 150_000 : 150;
    if (!/^(?:0|[1-9]\d*)(?:\.\d+)?$/.test(normalized) || !Number.isFinite(val) || val <= 0 || val > maximum) {
      setError(unit === 'g'
        ? 'Por favor ingresa un peso válido mayor que cero y hasta 150000 g.'
        : 'Por favor ingresa un peso válido entre 0.1 y 150 kg.');
      return;
    }
    setError(undefined);
    onContinue(normalized, unit);
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        testID="weight-screen"
      >
        <Card style={styles.card}>
          <CardHeader style={styles.header}>
            <CardTitle style={styles.title}>Registro de Peso</CardTitle>
          </CardHeader>
          <CardContent style={styles.content}>
            <Text style={styles.subtitle}>
              Ingresa el peso medido en kilogramos o gramos para evaluar el desarrollo.
            </Text>

            <View style={styles.inputBox}>
              <Input
                testID="weight-input"
                label="Peso corporal"
                placeholder="ej. 5.4"
                keyboardType="decimal-pad"
                value={valueStr}
                onChangeText={(text) => {
                  setValueStr(text);
                  setError(undefined);
                }}
                error={error}
              />
            </View>

            <View style={styles.unitSelector}>
              <Text style={styles.unitLabel}>Unidad de medida:</Text>
              <View style={styles.unitButtons}>
                <Button
                  testID="unit-kg-btn"
                  variant={unit === 'kg' ? 'default' : 'outline'}
                  size="sm"
                  style={[styles.unitBtn, unit === 'kg' && styles.unitBtnActive]}
                  onPress={() => setUnit('kg')}
                >
                  kg
                </Button>
                <Button
                  testID="unit-g-btn"
                  variant={unit === 'g' ? 'default' : 'outline'}
                  size="sm"
                  style={[styles.unitBtn, unit === 'g' && styles.unitBtnActive]}
                  onPress={() => setUnit('g')}
                >
                  g
                </Button>
              </View>
            </View>

            <View style={styles.actions}>
              {onBack && (
                <Button
                  testID="back-btn"
                  variant="outline"
                  style={styles.backBtn}
                  onPress={onBack}
                >
                  Atrás
                </Button>
              )}
              <Button
                testID="continue-btn"
                variant="default"
                style={styles.continueBtn}
                onPress={handleContinue}
              >
                Continuar
              </Button>
            </View>
          </CardContent>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 16,
    justifyContent: 'center',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderColor: '#E2E8F0',
    borderWidth: 1,
    padding: 16,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  header: {
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
  },
  content: {
    gap: 16,
    paddingTop: 12,
  },
  subtitle: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 18,
  },
  inputBox: {
    marginTop: 4,
  },
  unitSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  unitLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
  },
  unitButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  unitBtn: {
    borderRadius: 10,
    minWidth: 48,
  },
  unitBtnActive: {
    backgroundColor: '#0284C7',
    borderColor: '#0284C7',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 8,
  },
  backBtn: {
    borderRadius: 12,
    borderColor: '#CBD5E1',
    flex: 1,
  },
  continueBtn: {
    borderRadius: 12,
    backgroundColor: '#0284C7',
    flex: 2,
  },
});

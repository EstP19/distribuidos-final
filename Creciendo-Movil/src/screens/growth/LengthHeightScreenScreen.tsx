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
import { MeasurementMethod, MeasurementUnit } from '../../modules/growth/growth-contracts';

export interface LengthHeightScreenScreenProps {
  onContinue: (value: string, unit: MeasurementUnit, method: MeasurementMethod) => void;
  onBack?: () => void;
}

export function LengthHeightScreenScreen({
  onContinue,
  onBack,
}: LengthHeightScreenScreenProps): React.JSX.Element {
  const [valueStr, setValueStr] = useState('');
  const [method, setMethod] = useState<MeasurementMethod>('RECUMBENT_LENGTH');
  const [error, setError] = useState<string | undefined>();

  const handleContinue = () => {
    const normalized = valueStr.trim().replace(',', '.');
    const val = Number(normalized);
    if (!/^(?:0|[1-9]\d*)(?:\.\d+)?$/.test(normalized) || !Number.isFinite(val) || val <= 10 || val > 220) {
      setError('Por favor ingresa una longitud o estatura válida entre 10 y 220 cm.');
      return;
    }
    setError(undefined);
    onContinue(normalized, 'cm', method);
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        testID="length-height-screen"
      >
        <Card style={styles.card}>
          <CardHeader style={styles.header}>
            <CardTitle style={styles.title}>Registro de Talla / Estatura</CardTitle>
          </CardHeader>
          <CardContent style={styles.content}>
            <Text style={styles.subtitle}>
              Ingresa la longitud acostado (lactantes) o estatura de pie en centímetros.
            </Text>

            <View style={styles.inputBox}>
              <Input
                testID="length-input"
                label="Talla / Estatura (cm)"
                placeholder="ej. 62.5"
                keyboardType="decimal-pad"
                value={valueStr}
                onChangeText={(text) => {
                  setValueStr(text);
                  setError(undefined);
                }}
                error={error}
              />
            </View>

            <View style={styles.methodSelector}>
              <Text style={styles.methodLabel}>Posición de Medición:</Text>
              <View style={styles.methodButtons}>
                <Button
                  testID="method-recumbent-btn"
                  variant={method === 'RECUMBENT_LENGTH' ? 'default' : 'outline'}
                  size="sm"
                  style={[styles.methodBtn, method === 'RECUMBENT_LENGTH' && styles.methodBtnActive]}
                  onPress={() => setMethod('RECUMBENT_LENGTH')}
                >
                  Acostado (Longitud)
                </Button>
                <Button
                  testID="method-standing-btn"
                  variant={method === 'STANDING_HEIGHT' ? 'default' : 'outline'}
                  size="sm"
                  style={[styles.methodBtn, method === 'STANDING_HEIGHT' && styles.methodBtnActive]}
                  onPress={() => setMethod('STANDING_HEIGHT')}
                >
                  De Pie (Estatura)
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
  methodSelector: {
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
  },
  methodLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
  },
  methodButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  methodBtn: {
    flex: 1,
    borderRadius: 10,
  },
  methodBtnActive: {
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

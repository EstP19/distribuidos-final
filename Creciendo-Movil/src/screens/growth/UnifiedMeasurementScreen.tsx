import React, { useState, useMemo } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Button } from '../../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Text } from '../../ui/text';
import { useCreciendoTheme } from '../../ui/semantic-theme';
import { MeasurementMethod, MeasurementUnit, AnthropometryMeasurement } from '../../modules/growth/growth-contracts';

export interface UnifiedMeasurementData {
  weight?: { value: string; unit: MeasurementUnit };
  height?: { value: string; unit: MeasurementUnit; method: MeasurementMethod };
  headCircumference?: { value: string; unit: MeasurementUnit };
  measuredAt: string;
  source: AnthropometryMeasurement['source'];
  notes?: string;
}

export interface UnifiedMeasurementScreenProps {
  childName?: string;
  isSubmitting?: boolean;
  errorMessage?: string;
  onSubmit: (data: UnifiedMeasurementData) => void;
  onBack: () => void;
}

export function UnifiedMeasurementScreen({
  childName = 'Esteban',
  isSubmitting = false,
  errorMessage,
  onSubmit,
  onBack,
}: UnifiedMeasurementScreenProps): React.JSX.Element {
  const theme = useCreciendoTheme();

  // Peso
  const [weightStr, setWeightStr] = useState('');
  const [weightUnit, setWeightUnit] = useState<MeasurementUnit>('kg');

  // Talla
  const [heightStr, setHeightStr] = useState('');
  const [heightMethod, setHeightMethod] = useState<MeasurementMethod>('STANDING_HEIGHT');

  // Cefálico
  const [headStr, setHeadStr] = useState('');

  // Metadatos
  const [source, setSource] = useState<AnthropometryMeasurement['source']>('GUARDIAN_OBSERVATION');
  const [notes, setNotes] = useState('');
  const [validationError, setValidationError] = useState<string | undefined>();

  // Conteo de métricas válidas listas para guardar
  const validCount = useMemo(() => {
    let count = 0;
    if (weightStr.trim()) count++;
    if (heightStr.trim()) count++;
    if (headStr.trim()) count++;
    return count;
  }, [weightStr, heightStr, headStr]);

  const handleSubmit = () => {
    setValidationError(undefined);

    const normWeight = weightStr.trim().replace(',', '.');
    const normHeight = heightStr.trim().replace(',', '.');
    const normHead = headStr.trim().replace(',', '.');

    if (!normWeight && !normHeight && !normHead) {
      setValidationError('Por favor ingresa al menos una medición (peso, talla o perímetro cefálico).');
      return;
    }

    if (normWeight) {
      const val = Number(normWeight);
      const max = weightUnit === 'g' ? 150000 : 150;
      if (isNaN(val) || val <= 0 || val > max) {
        setValidationError('El peso ingresado no es válido. Debe ser mayor a cero.');
        return;
      }
    }

    if (normHeight) {
      const val = Number(normHeight);
      if (isNaN(val) || val < 20 || val > 250) {
        setValidationError('La talla ingresada debe estar entre 20 y 250 cm.');
        return;
      }
    }

    if (normHead) {
      const val = Number(normHead);
      if (isNaN(val) || val < 20 || val > 75) {
        setValidationError('El perímetro cefálico debe estar entre 20 y 75 cm.');
        return;
      }
    }

    onSubmit({
      weight: normWeight ? { value: normWeight, unit: weightUnit } : undefined,
      height: normHeight ? { value: normHeight, unit: 'cm', method: heightMethod } : undefined,
      headCircumference: normHead ? { value: normHead, unit: 'cm' } : undefined,
      measuredAt: new Date().toISOString(),
      source,
      notes: notes.trim() || undefined,
    });
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      testID="unified-measurement-screen"
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Cabecera */}
        <View style={styles.header}>
          <Pressable
            testID="unified-back-btn"
            accessibilityRole="button"
            accessibilityLabel="Volver al historial"
            style={({ pressed }) => [styles.backBtn, { backgroundColor: theme.surface, borderColor: theme.border }, pressed && styles.pressed]}
            onPress={onBack}
          >
            <Feather name="arrow-left" size={22} color={theme.textPrimary} />
          </Pressable>
          <View style={styles.headerTextContainer}>
            <Text style={[styles.title, { color: theme.textPrimary }]}>Control de Crecimiento</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Registro integral para {childName}</Text>
          </View>
        </View>

        {/* Mensaje de error general o de validación */}
        {(errorMessage || validationError) && (
          <View style={styles.errorBanner} accessibilityRole="alert">
            <Feather name="alert-circle" size={18} color="#DC2626" />
            <Text style={styles.errorText}>{errorMessage || validationError}</Text>
          </View>
        )}

        {/* 1. Tarjeta de Peso */}
        <Card style={[styles.metricCard, { backgroundColor: theme.surface, borderColor: theme.cardBorder }]}>
          <CardHeader style={styles.cardHeader}>
            <View style={[styles.iconCircle, { backgroundColor: theme.surfaceSubtle }]}>
              <Feather name="activity" size={20} color={theme.actionPrimary} />
            </View>
            <View style={styles.cardTitleBox}>
              <CardTitle style={[styles.metricTitle, { color: theme.textPrimary }]}>Peso Corporal</CardTitle>
              <Text style={[styles.metricHint, { color: theme.textSecondary }]}>Balanza digital o pediátrica</Text>
            </View>
            {/* Toggle de unidad */}
            <View style={[styles.unitToggle, { backgroundColor: theme.inputBackground }]}>
              <Pressable
                style={[styles.unitBtn, weightUnit === 'kg' && styles.unitBtnActive]}
                onPress={() => setWeightUnit('kg')}
              >
                <Text style={[styles.unitText, weightUnit === 'kg' && styles.unitTextActive]}>kg</Text>
              </Pressable>
              <Pressable
                style={[styles.unitBtn, weightUnit === 'g' && styles.unitBtnActive]}
                onPress={() => setWeightUnit('g')}
              >
                <Text style={[styles.unitText, weightUnit === 'g' && styles.unitTextActive]}>g</Text>
              </Pressable>
            </View>
          </CardHeader>
          <CardContent style={styles.cardBody}>
            <View style={[styles.inputWrapper, { backgroundColor: theme.inputBackground, borderColor: theme.border }]}>
              <TextInput
                testID="input-weight"
                style={[styles.numericInput, { color: theme.textPrimary }]}
                placeholder={weightUnit === 'kg' ? 'ej. 10.5' : 'ej. 10500'}
                placeholderTextColor={theme.textMuted}
                keyboardType="decimal-pad"
                value={weightStr}
                onChangeText={setWeightStr}
              />
              <Text style={[styles.inputUnitSuffix, { color: theme.textMuted }]}>{weightUnit}</Text>
            </View>
          </CardContent>
        </Card>

        {/* 2. Tarjeta de Talla */}
        <Card style={[styles.metricCard, { backgroundColor: theme.surface, borderColor: theme.cardBorder }]}>
          <CardHeader style={styles.cardHeader}>
            <View style={[styles.iconCircle, { backgroundColor: theme.surfaceSubtle }]}>
              <Feather name="maximize-2" size={20} color={theme.brandHeight || '#10B981'} />
            </View>
            <View style={styles.cardTitleBox}>
              <CardTitle style={[styles.metricTitle, { color: theme.textPrimary }]}>Talla / Estatura</CardTitle>
              <Text style={[styles.metricHint, { color: theme.textSecondary }]}>Longitud o altura de pie</Text>
            </View>
          </CardHeader>
          <CardContent style={styles.cardBody}>
            <View style={[styles.inputWrapper, { backgroundColor: theme.inputBackground, borderColor: theme.border }]}>
              <TextInput
                testID="input-height"
                style={[styles.numericInput, { color: theme.textPrimary }]}
                placeholder="ej. 78.5"
                placeholderTextColor={theme.textMuted}
                keyboardType="decimal-pad"
                value={heightStr}
                onChangeText={setHeightStr}
              />
              <Text style={[styles.inputUnitSuffix, { color: theme.textMuted }]}>cm</Text>
            </View>

            {/* Selector de método (De pie vs Acostado) */}
            <View style={styles.methodSelector}>
              <Pressable
                style={[styles.methodChip, { backgroundColor: theme.inputBackground }, heightMethod === 'STANDING_HEIGHT' && styles.methodChipActive]}
                onPress={() => setHeightMethod('STANDING_HEIGHT')}
              >
                <Text style={[styles.methodChipText, heightMethod === 'STANDING_HEIGHT' && styles.methodChipTextActive]}>
                  De pie (Estadiómetro)
                </Text>
              </Pressable>
              <Pressable
                style={[styles.methodChip, { backgroundColor: theme.inputBackground }, heightMethod === 'RECUMBENT_LENGTH' && styles.methodChipActive]}
                onPress={() => setHeightMethod('RECUMBENT_LENGTH')}
              >
                <Text style={[styles.methodChipText, heightMethod === 'RECUMBENT_LENGTH' && styles.methodChipTextActive]}>
                  Acostado (Infantómetro)
                </Text>
              </Pressable>
            </View>
          </CardContent>
        </Card>

        {/* 3. Tarjeta de Perímetro Cefálico */}
        <Card style={[styles.metricCard, { backgroundColor: theme.surface, borderColor: theme.cardBorder }]}>
          <CardHeader style={styles.cardHeader}>
            <View style={[styles.iconCircle, { backgroundColor: theme.surfaceSubtle }]}>
              <Feather name="target" size={20} color={theme.brandHead || '#8B5CF6'} />
            </View>
            <View style={styles.cardTitleBox}>
              <View style={styles.titleWithBadge}>
                <CardTitle style={[styles.metricTitle, { color: theme.textPrimary }]}>Perímetro Cefálico</CardTitle>
                <View style={[styles.optionalBadge, { backgroundColor: theme.surfaceSubtle }]}>
                  <Text style={[styles.optionalBadgeText, { color: theme.textMuted }]}>Opcional</Text>
                </View>
              </View>
              <Text style={[styles.metricHint, { color: theme.textSecondary }]}>Cinta métrica sobre cejas y orejas</Text>
            </View>
          </CardHeader>
          <CardContent style={styles.cardBody}>
            <View style={[styles.inputWrapper, { backgroundColor: theme.inputBackground, borderColor: theme.border }]}>
              <TextInput
                testID="input-head"
                style={[styles.numericInput, { color: theme.textPrimary }]}
                placeholder="ej. 46.0"
                placeholderTextColor={theme.textMuted}
                keyboardType="decimal-pad"
                value={headStr}
                onChangeText={setHeadStr}
              />
              <Text style={[styles.inputUnitSuffix, { color: theme.textMuted }]}>cm</Text>
            </View>
          </CardContent>
        </Card>

        {/* 4. Origen y Observaciones */}
        <Card style={[styles.metadataCard, { backgroundColor: theme.surface, borderColor: theme.cardBorder }]}>
          <CardContent style={styles.metadataBody}>
            <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>Lugar de la Medición</Text>
            <View style={styles.sourceSelector}>
              <Pressable
                style={[styles.sourceChip, { backgroundColor: theme.inputBackground, borderColor: theme.border }, source === 'GUARDIAN_OBSERVATION' && styles.sourceChipActive]}
                onPress={() => setSource('GUARDIAN_OBSERVATION')}
              >
                <Feather name="home" size={14} color={source === 'GUARDIAN_OBSERVATION' ? theme.actionPrimary : theme.textMuted} />
                <Text style={[styles.sourceText, { color: theme.textSecondary }, source === 'GUARDIAN_OBSERVATION' && styles.sourceTextActive]}>
                  En Casa (Padres)
                </Text>
              </Pressable>
              <Pressable
                style={[styles.sourceChip, { backgroundColor: theme.inputBackground, borderColor: theme.border }, source === 'CLINICIAN_ENTRY' && styles.sourceChipActive]}
                onPress={() => setSource('CLINICIAN_ENTRY')}
              >
                <Feather name="shield" size={14} color={source === 'CLINICIAN_ENTRY' ? theme.actionPrimary : theme.textMuted} />
                <Text style={[styles.sourceText, { color: theme.textSecondary }, source === 'CLINICIAN_ENTRY' && styles.sourceTextActive]}>
                  Control Médico
                </Text>
              </Pressable>
            </View>

            <Text style={[styles.sectionLabel, { marginTop: 12, color: theme.textSecondary }]}>Notas u Observaciones (Opcional)</Text>
            <TextInput
              testID="input-notes"
              style={[styles.notesInput, { backgroundColor: theme.inputBackground, borderColor: theme.border, color: theme.textPrimary }]}
              placeholder="ej. Control de los 18 meses, pediatra doctor Pérez"
              placeholderTextColor={theme.textMuted}
              value={notes}
              onChangeText={setNotes}
              maxLength={200}
            />
          </CardContent>
        </Card>

        {/* Espacio para que el scroll no tape el botón */}
        <View style={{ height: 90 }} />
      </ScrollView>

      {/* Thumb Zone: Botón fijo inferior */}
      <View style={[styles.bottomBar, { backgroundColor: theme.surface, borderTopColor: theme.border }]}>
        <Button
          testID="submit-unified-measurements-btn"
          variant="default"
          style={[styles.submitBtn, validCount === 0 && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={isSubmitting}
        >
          {isSubmitting
            ? 'Guardando mediciones...'
            : validCount > 0
            ? `Guardar Control (${validCount} ${validCount === 1 ? 'medición' : 'mediciones'})`
            : 'Ingresa al menos una medición'}
        </Button>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    padding: 16,
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 4,
    marginBottom: 4,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.96 }],
  },
  headerTextContainer: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 1,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
  },
  errorText: {
    fontSize: 13,
    color: '#B91C1C',
    flex: 1,
    lineHeight: 18,
  },
  metricCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderColor: '#E2E8F0',
    borderWidth: 1,
    padding: 14,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 8,
    gap: 12,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardTitleBox: {
    flex: 1,
  },
  metricTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
  },
  metricHint: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 1,
  },
  titleWithBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  optionalBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  optionalBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#64748B',
  },
  unitToggle: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    padding: 2,
  },
  unitBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  unitBtnActive: {
    backgroundColor: '#0284C7',
  },
  unitText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
  },
  unitTextActive: {
    color: '#FFFFFF',
  },
  cardBody: {
    gap: 10,
    paddingTop: 4,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 14,
  },
  numericInput: {
    flex: 1,
    height: 48,
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
  inputUnitSuffix: {
    fontSize: 15,
    fontWeight: '700',
    color: '#64748B',
    marginLeft: 6,
  },
  methodSelector: {
    flexDirection: 'row',
    gap: 8,
  },
  methodChip: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
  },
  methodChipActive: {
    backgroundColor: '#DCFCE7',
    borderWidth: 1,
    borderColor: '#16A34A',
  },
  methodChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
  },
  methodChipTextActive: {
    color: '#15803D',
    fontWeight: '700',
  },
  metadataCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderColor: '#E2E8F0',
    borderWidth: 1,
    padding: 14,
  },
  metadataBody: {
    gap: 8,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
    textTransform: 'uppercase',
  },
  sourceSelector: {
    flexDirection: 'row',
    gap: 10,
  },
  sourceChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sourceChipActive: {
    backgroundColor: '#EFF6FF',
    borderColor: '#0284C7',
  },
  sourceText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
  },
  sourceTextActive: {
    color: '#0284C7',
    fontWeight: '700',
  },
  notesInput: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: '#0F172A',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 28 : 16,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 8,
  },
  submitBtn: {
    borderRadius: 16,
    minHeight: 50,
    backgroundColor: '#0284C7',
  },
  submitBtnDisabled: {
    backgroundColor: '#94A3B8',
  },
});

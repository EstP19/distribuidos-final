import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { Button, Input, Text, View } from '../../ui';
import { OnboardingScreenFrame } from '../../modules/onboarding/components/OnboardingScreenFrame';

export interface GestationalAgeScreenScreenProps {
  step?: number;
  progressPercent?: number;
  initialWeeks?: number;
  initialDays?: number;
  onSubmitGestationalAge?: (weeks: number | null, days: number | null) => void;
  onContinue?: () => void;
  onBack?: () => void;
}

export const GestationalAgeScreenScreen: React.FC<GestationalAgeScreenScreenProps> = ({
  step = 4,
  progressPercent = 80,
  initialWeeks,
  initialDays = 0,
  onSubmitGestationalAge,
  onContinue,
  onBack,
}) => {
  const [weeksStr, setWeeksStr] = useState(initialWeeks !== undefined ? String(initialWeeks) : '');
  const [daysStr, setDaysStr] = useState(String(initialDays));
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = () => {
    const weeks = parseInt(weeksStr, 10);
    const days = parseInt(daysStr, 10);

    if (isNaN(weeks) || weeks < 22 || weeks > 36) {
      setError('Las semanas de gestación prematura deben estar entre 22 y 36 semanas.');
      return;
    }

    if (isNaN(days) || days < 0 || days > 6) {
      setError('Los días de gestación deben estar entre 0 y 6 días.');
      return;
    }

    setError(null);
    onSubmitGestationalAge?.(weeks, days);
    onContinue?.();
  };

  const handleSkipUnknown = () => {
    setError(null);
    onSubmitGestationalAge?.(null, null);
    onContinue?.();
  };

  return (
    <OnboardingScreenFrame headerTitle="Preferencias De Salud" step={step} totalSteps={5} progressPercent={progressPercent} testID="gestational-age-screen">
      <View style={styles.container}>
      <View style={styles.header}>
        <Text variant="titleLarge" style={styles.title}>
          Edad Gestacional al Nacer
        </Text>
        <Text variant="bodyLarge" colorRole="muted" style={styles.subtitle}>
          Especifica las semanas y días completados al momento del nacimiento para calcular con precisión la edad corregida.
        </Text>
      </View>

      <View style={styles.formContainer}>
        <View style={styles.row}>
          <View style={styles.halfWidth}>
            <Input
              label="Semanas (22-36)"
              value={weeksStr}
              onChangeText={(val) => {
                setWeeksStr(val);
                if (error) setError(null);
              }}
              placeholder="Ej. 32"
              keyboardType="numeric"
              testID="weeks-input"
            />
          </View>
          <View style={styles.halfWidth}>
            <Input
              label="Días (0-6)"
              value={daysStr}
              onChangeText={(val) => {
                setDaysStr(val);
                if (error) setError(null);
              }}
              placeholder="Ej. 4"
              keyboardType="numeric"
              testID="days-input"
            />
          </View>
        </View>

        {error && (
          <Text variant="caption" colorRole="muted" style={styles.errorText}>
            {error}
          </Text>
        )}

        <TouchableOpacity onPress={handleSkipUnknown} accessibilityRole="button" style={styles.unknownButton}>
          <Text variant="bodyMedium" colorRole="action">
            No sé las semanas exactas de gestación
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        {onBack && (
          <TouchableOpacity onPress={onBack} accessibilityRole="button" style={styles.backButton}>
            <Text variant="bodyMedium" colorRole="action">
              Volver
            </Text>
          </TouchableOpacity>
        )}

        <Button
          onPress={handleSubmit}
          disabled={!weeksStr.trim()}
          variant="default"
          fullWidth
          testID="continue-button"
        >
          Continuar
        </Button>
      </View>
      </View>
    </OnboardingScreenFrame>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
  },
  header: {
    marginTop: 32,
    gap: 8,
  },
  title: {
    fontWeight: '700',
    color: '#0F172A',
  },
  subtitle: {
    lineHeight: 22,
  },
  formContainer: {
    gap: 16,
    marginVertical: 24,
  },
  row: {
    flexDirection: 'row',
    gap: 16,
  },
  halfWidth: {
    flex: 1,
  },
  errorText: {
    color: '#EF4444',
  },
  unknownButton: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
  },
  footer: {
    gap: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  backButton: {
    paddingVertical: 8,
  },
});

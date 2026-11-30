import React, { useState } from 'react';
import { StyleSheet, Switch, View as RNView } from 'react-native';
import { Input, Text } from '../../ui';
import { OnboardingScreenFrame } from '../../modules/onboarding/components/OnboardingScreenFrame';

export type PrematurityAnswer = 'yes' | 'no' | 'unknown';

export interface PrematurityQuestionScreenScreenProps {
  step?: number;
  progressPercent?: number;
  initialAnswer?: PrematurityAnswer;
  initialWeeks?: number;
  onSelectAnswer?: (answer: PrematurityAnswer) => void;
  onSubmitClinicalDetails?: (isPremature: boolean, weeks?: number) => void;
  onContinue?: () => void;
  onBack?: () => void;
}

export const PrematurityQuestionScreenScreen: React.FC<PrematurityQuestionScreenScreenProps> = ({
  step = 4,
  progressPercent = 75,
  initialAnswer = 'no',
  initialWeeks,
  onSelectAnswer,
  onSubmitClinicalDetails,
  onContinue = () => {},
  onBack,
}) => {
  const [isPremature, setIsPremature] = useState(initialAnswer === 'yes');
  const [weeksStr, setWeeksStr] = useState(initialWeeks ? String(initialWeeks) : '');

  const handleToggle = (val: boolean) => {
    setIsPremature(val);
    onSelectAnswer?.(val ? 'yes' : 'no');
  };

  const handleNext = () => {
    const weeks = isPremature && weeksStr ? parseInt(weeksStr, 10) : undefined;
    // Persist the default "a término" choice even when the guardian never toggles the switch.
    onSelectAnswer?.(isPremature ? 'yes' : 'no');
    onSubmitClinicalDetails?.(isPremature, weeks);
    onContinue?.();
  };

  return (
    <OnboardingScreenFrame
      headerTitle="Preferencias De Salud"
      step={step}
      totalSteps={5}
      progressPercent={progressPercent}
      title="Detalles Clínicos"
      subtitle="Por favor, indícanos algunos detalles importantes sobre el historial médico."
      onBack={onBack}
      onContinue={handleNext}
      continueText="Continuar"
      testID="prematurity-question-screen"
    >
      <RNView style={styles.container}>
        {/* Prematurity Toggle Card */}
        <RNView style={styles.toggleCard}>
          <RNView style={styles.toggleTextGroup}>
            <Text variant="bodyLarge" style={styles.toggleTitle}>
              ¿Nació prematuro?
            </Text>
            <Text variant="caption" style={styles.toggleSubtitle}>
              Menos de 37 semanas de gestación
            </Text>
          </RNView>

          <Switch
            value={isPremature}
            onValueChange={handleToggle}
            trackColor={{ false: '#E2E8F0', true: '#0284C7' }}
            thumbColor="#FFFFFF"
            testID="prematurity-switch"
          />
        </RNView>

        {/* Gestational Weeks Input if active */}
        {isPremature ? (
          <RNView style={styles.weeksInputContainer}>
            <Input
              label="Semanas de gestación (22-36)"
              value={weeksStr}
              onChangeText={setWeeksStr}
              placeholder="Ej. 32"
              keyboardType="numeric"
              testID="weeks-input"
            />
          </RNView>
        ) : null}

      </RNView>
    </OnboardingScreenFrame>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 20,
    marginTop: 8,
  },
  toggleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  toggleTextGroup: {
    flex: 1,
    gap: 4,
    paddingRight: 12,
  },
  toggleTitle: {
    fontWeight: '700',
    fontSize: 16,
    color: '#0F172A',
  },
  toggleSubtitle: {
    fontSize: 13,
    color: '#64748B',
  },
  weeksInputContainer: {
    marginTop: -4,
  },
});

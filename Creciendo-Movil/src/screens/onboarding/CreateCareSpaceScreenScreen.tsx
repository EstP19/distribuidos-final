import React, { useState } from 'react';
import { StyleSheet, View as RNView } from 'react-native';
import { Input, useCreciendoTheme } from '../../ui';
import { OnboardingScreenFrame } from '../../modules/onboarding/components/OnboardingScreenFrame';

export interface CreateCareSpaceScreenScreenProps {
  initialCareSpaceName?: string;
  onSubmitCareSpaceName?: (name: string) => Promise<void> | void;
  onContinue?: () => void;
  onBack?: () => void;
}

export const CreateCareSpaceScreenScreen: React.FC<CreateCareSpaceScreenScreenProps> = ({
  initialCareSpaceName = '',
  onSubmitCareSpaceName,
  onContinue = () => {},
  onBack,
}) => {
  const theme = useCreciendoTheme();
  const [name, setName] = useState(initialCareSpaceName);
  const [error, setError] = useState<string | null>(null);

  const handleNext = () => {
    if (!name.trim() || name.trim().length < 2) {
      setError('El nombre del espacio de cuidado debe tener al menos 2 caracteres.');
      return;
    }
    setError(null);
    onSubmitCareSpaceName?.(name.trim());
    onContinue?.();
  };

  return (
    <OnboardingScreenFrame
      headerTitle="Perfil Del Niño"
      step={2}
      totalSteps={5}
      progressPercent={40}
      title="¿Cómo se llama tu espacio familiar?"
      subtitle="Dale un nombre a tu hogar para organizar la información de tu familia."
      onBack={onBack}
      onContinue={handleNext}
      continueText="Siguiente"
      continueDisabled={!name.trim()}
      testID="create-care-space-screen"
    >
      <RNView style={styles.formContainer}>
        <Input
          label="Nombre del espacio familiar"
          value={name}
          onChangeText={(val) => {
            setName(val);
            if (error) setError(null);
          }}
          placeholder="Ej. Familia Pérez"
          error={error || undefined}
          autoFocus
          testID="care-space-name-input"
          containerStyle={styles.inputContainer}
        />
      </RNView>
    </OnboardingScreenFrame>
  );
};

const styles = StyleSheet.create({
  formContainer: {
    marginTop: 12,
  },
  inputContainer: {
    marginVertical: 8,
  },
});

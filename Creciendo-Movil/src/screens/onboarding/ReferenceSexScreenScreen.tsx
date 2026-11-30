import React, { useState } from 'react';
import { Pressable, StyleSheet, View as RNView } from 'react-native';
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Text, useCreciendoTheme } from '../../ui';
import { OnboardingScreenFrame } from '../../modules/onboarding/components/OnboardingScreenFrame';

export type ReferenceSex = 'female' | 'male';

export interface ReferenceSexScreenScreenProps {
  step?: number;
  progressPercent?: number;
  initialReferenceSex?: ReferenceSex;
  onSelectReferenceSex?: (sex: ReferenceSex) => void;
  onContinue?: () => void;
  onBack?: () => void;
}

export const ReferenceSexScreenScreen: React.FC<ReferenceSexScreenScreenProps> = ({
  step = 3,
  progressPercent = 60,
  initialReferenceSex,
  onSelectReferenceSex,
  onContinue = () => {},
  onBack,
}) => {
  const theme = useCreciendoTheme();
  const [selected, setSelected] = useState<ReferenceSex | undefined>(initialReferenceSex);

  const handleSelect = (sex: ReferenceSex) => {
    setSelected(sex);
    onSelectReferenceSex?.(sex);
  };

  return (
    <OnboardingScreenFrame
      headerTitle="Perfil Del Niño"
      step={step}
      totalSteps={5}
      progressPercent={progressPercent}
      title="Cuentanos un poco más sobre ti"
      subtitle="Esta información nos ayuda a personalizar tu experiencia y brindarte recomendaciones más precisas."
      onBack={onBack}
      onContinue={onContinue}
      continueText="Continuar"
      continueDisabled={!selected}
      testID="reference-sex-screen"
    >
      <RNView style={styles.sectionContainer}>
        <Text variant="caption" style={styles.sectionLabel}>
          SEXO DE REFERENCIA
        </Text>

        <RNView style={styles.cardsRow}>
          {/* Card Niño */}
          <Pressable
            onPress={() => handleSelect('male')}
            accessibilityRole="button"
            accessibilityState={{ selected: selected === 'male' }}
            style={({ pressed }) => [
              styles.sexCard,
              selected === 'male' && styles.sexCardSelected,
              pressed && styles.cardPressed,
            ]}
            testID="sex-male-option"
          >
            <RNView style={[styles.avatarCircle, selected === 'male' && styles.avatarCircleSelected]}>
              <MaterialCommunityIcons
                name="face-man-profile"
                size={36}
                color={selected === 'male' ? '#0284C7' : '#64748B'}
              />
            </RNView>
            <Text variant="bodyLarge" style={[styles.cardTitle, selected === 'male' && styles.cardTitleSelected]}>
              Niño
            </Text>
          </Pressable>

          {/* Card Niña */}
          <Pressable
            onPress={() => handleSelect('female')}
            accessibilityRole="button"
            accessibilityState={{ selected: selected === 'female' }}
            style={({ pressed }) => [
              styles.sexCard,
              selected === 'female' && styles.sexCardSelected,
              pressed && styles.cardPressed,
            ]}
            testID="sex-female-option"
          >
            <RNView style={[styles.avatarCircle, selected === 'female' && styles.avatarCircleSelected]}>
              <MaterialCommunityIcons
                name="face-woman-profile"
                size={36}
                color={selected === 'female' ? '#EC4899' : '#64748B'}
              />
            </RNView>
            <Text variant="bodyLarge" style={[styles.cardTitle, selected === 'female' && styles.cardTitleSelected]}>
              Niña
            </Text>
          </Pressable>
        </RNView>
      </RNView>
    </OnboardingScreenFrame>
  );
};

const styles = StyleSheet.create({
  sectionContainer: {
    gap: 12,
    marginTop: 8,
  },
  sectionLabel: {
    fontWeight: '700',
    fontSize: 12,
    letterSpacing: 0.8,
    color: '#475569',
  },
  cardsRow: {
    flexDirection: 'row',
    gap: 16,
  },
  sexCard: {
    flex: 1,
    aspectRatio: 0.95,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  sexCardSelected: {
    backgroundColor: '#F0F9FF',
    borderColor: '#0284C7',
    borderWidth: 2,
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
  },
  cardPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  avatarCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarCircleSelected: {
    backgroundColor: '#E0F2FE',
  },
  cardTitle: {
    fontWeight: '700',
    fontSize: 17,
    color: '#334155',
  },
  cardTitleSelected: {
    color: '#0284C7',
  },
});

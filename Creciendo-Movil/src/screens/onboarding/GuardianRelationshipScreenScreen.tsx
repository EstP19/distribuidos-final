import React, { useState } from 'react';
import { Pressable, StyleSheet, View as RNView } from 'react-native';
import { Feather, FontAwesome5, Ionicons, MaterialIcons } from '@expo/vector-icons';
import { Text, useCreciendoTheme } from '../../ui';
import { OnboardingScreenFrame } from '../../modules/onboarding/components/OnboardingScreenFrame';

export type GuardianRelationship = 'mother' | 'father' | 'grandparent' | 'other' | 'guardian';

export interface GuardianRelationshipScreenScreenProps {
  initialRelationship?: GuardianRelationship;
  onSelectRelationship?: (relationship: GuardianRelationship) => void;
  onContinue?: () => void;
  onBack?: () => void;
}

interface RelationshipOption {
  id: GuardianRelationship;
  label: string;
  renderIcon: (isSelected: boolean) => React.ReactNode;
}

const OPTIONS: RelationshipOption[] = [
  {
    id: 'mother',
    label: 'Madre',
    renderIcon: (selected) => (
      <Ionicons name="woman" size={32} color={selected ? '#0284C7' : '#64748B'} />
    ),
  },
  {
    id: 'father',
    label: 'Padre',
    renderIcon: (selected) => (
      <Ionicons name="man" size={32} color={selected ? '#0284C7' : '#64748B'} />
    ),
  },
  {
    id: 'grandparent',
    label: 'Abuelo/a',
    renderIcon: (selected) => (
      <MaterialIcons name="elderly" size={32} color={selected ? '#0284C7' : '#64748B'} />
    ),
  },
  {
    id: 'other',
    label: 'Otro',
    renderIcon: (selected) => (
      <Ionicons name="people" size={32} color={selected ? '#0284C7' : '#64748B'} />
    ),
  },
];

export const GuardianRelationshipScreenScreen: React.FC<GuardianRelationshipScreenScreenProps> = ({
  initialRelationship,
  onSelectRelationship,
  onContinue = () => {},
  onBack,
}) => {
  const theme = useCreciendoTheme();
  const [selected, setSelected] = useState<GuardianRelationship | undefined>(initialRelationship);

  const handleSelect = (rel: GuardianRelationship) => {
    setSelected(rel);
    onSelectRelationship?.(rel);
  };

  return (
    <OnboardingScreenFrame
      headerTitle="Perfil Del Niño"
      step={2}
      totalSteps={5}
      progressPercent={45}
      title="¿Cuál es tu relación con el niño?"
      subtitle="Esto nos ayuda a personalizar la experiencia."
      onBack={onBack}
      onContinue={onContinue}
      continueText="Siguiente"
      continueDisabled={!selected}
      testID="guardian-relationship-screen"
    >
      <RNView style={styles.gridContainer}>
        {OPTIONS.map((opt) => {
          const isSelected = selected === opt.id;
          return (
            <Pressable
              key={opt.id}
              onPress={() => handleSelect(opt.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              style={({ pressed }) => [
                styles.gridCard,
                isSelected && styles.gridCardSelected,
                pressed && styles.gridCardPressed,
              ]}
              testID={`rel-${opt.id}-option`}
            >
              <RNView style={[styles.iconWrapper, isSelected && styles.iconWrapperSelected]}>
                {opt.renderIcon(isSelected)}
              </RNView>
              <Text
                variant="bodyLarge"
                style={[styles.cardLabel, isSelected && styles.cardLabelSelected]}
              >
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </RNView>
    </OnboardingScreenFrame>
  );
};

const styles = StyleSheet.create({
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginTop: 8,
  },
  gridCard: {
    width: '47%',
    aspectRatio: 1.15,
    backgroundColor: '#F8FAFC',
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 6,
    elevation: 1,
  },
  gridCardSelected: {
    backgroundColor: '#F0F9FF',
    borderColor: '#0284C7',
    borderWidth: 2,
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 3,
  },
  gridCardPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  iconWrapper: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  iconWrapperSelected: {
    backgroundColor: '#E0F2FE',
  },
  cardLabel: {
    fontWeight: '700',
    fontSize: 16,
    color: '#334155',
  },
  cardLabelSelected: {
    color: '#0284C7',
  },
});

import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { Button, Card, CardContent, Text, View } from '../../ui';
import { OnboardingScreenFrame } from '../../modules/onboarding/components/OnboardingScreenFrame';

export interface AllergyOption {
  id: string;
  label: string;
  description: string;
}

const COMMON_ALLERGIES: AllergyOption[] = [
  { id: 'aplv', label: 'Proteína de Leche de Vaca (APLV)', description: 'Alergia o intolerancia a la proteína láctea.' },
  { id: 'egg', label: 'Huevo', description: 'Reacción o sensibilidad al huevo o derivados.' },
  { id: 'nuts', label: 'Frutos Secos / Maní', description: 'Sensibilidad a cacahuates o frutos secos de árbol.' },
  { id: 'none', label: 'Ninguna alergia conocida', description: 'No se han observado alergias o intolerancias alimentarias.' },
];

export interface AllergiesScreenScreenProps {
  step?: number;
  progressPercent?: number;
  initialSelectedIds?: string[];
  onSubmitAllergies?: (selectedIds: string[]) => void;
  onContinue?: () => void;
  onBack?: () => void;
}

export const AllergiesScreenScreen: React.FC<AllergiesScreenScreenProps> = ({
  step = 4,
  progressPercent = 85,
  initialSelectedIds = ['none'],
  onSubmitAllergies,
  onContinue,
  onBack,
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>(initialSelectedIds);

  const handleToggle = (id: string) => {
    let next: string[];
    if (id === 'none') {
      next = ['none'];
    } else {
      const filtered = selectedIds.filter((item) => item !== 'none');
      if (filtered.includes(id)) {
        next = filtered.filter((item) => item !== id);
        if (next.length === 0) next = ['none'];
      } else {
        next = [...filtered, id];
      }
    }
    setSelectedIds(next);
  };

  const handleSubmit = () => {
    onSubmitAllergies?.(selectedIds);
    onContinue?.();
  };

  return (
    <OnboardingScreenFrame headerTitle="Preferencias De Salud" step={step} totalSteps={5} progressPercent={progressPercent} testID="allergies-screen">
      <View style={styles.container}>
      <View style={styles.header}>
        <Text variant="titleLarge" style={styles.title}>
          Alergias e Intolerancias
        </Text>
        <Text variant="bodyLarge" colorRole="muted" style={styles.subtitle}>
          Declara cualquier alergia observada o diagnosticada. Esta información se etiqueta como observación del guardián.
        </Text>
      </View>

      <View style={styles.optionsContainer}>
        {COMMON_ALLERGIES.map((option) => {
          const isSelected = selectedIds.includes(option.id);
          return (
            <TouchableOpacity
              key={option.id}
              onPress={() => handleToggle(option.id)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: isSelected }}
              testID={`allergy-option-${option.id}`}
            >
              <Card style={[styles.optionCard, isSelected && styles.selectedCard]}>
                <CardContent style={styles.cardContent}>
                  <Text variant="bodyMedium" style={styles.boldText}>
                    {isSelected ? '✓ ' : ''}{option.label}
                  </Text>
                  <Text variant="caption" colorRole="muted">
                    {option.description}
                  </Text>
                </CardContent>
              </Card>
            </TouchableOpacity>
          );
        })}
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
  optionsContainer: {
    gap: 12,
    marginVertical: 20,
  },
  optionCard: {
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0',
    borderWidth: 2,
  },
  selectedCard: {
    borderColor: '#0EA5E9',
    backgroundColor: '#F0F9FF',
  },
  cardContent: {
    gap: 4,
  },
  boldText: {
    fontWeight: '600',
    color: '#1E293B',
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

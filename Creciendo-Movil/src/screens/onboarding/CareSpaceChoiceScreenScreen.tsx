import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Button, Card, CardContent, Text, View } from '../../ui';
import { OnboardingProgress } from '../../modules/onboarding/components/OnboardingScreenFrame';

export type CareSpaceOption = 'create' | 'join';

export interface CareSpaceChoiceScreenScreenProps {
  initialOption?: CareSpaceOption;
  onSelectOption?: (option: CareSpaceOption) => void;
  onContinue?: () => void;
  onBack?: () => void;
}

export const CareSpaceChoiceScreenScreen: React.FC<CareSpaceChoiceScreenScreenProps> = ({
  initialOption = 'create',
  onSelectOption,
  onContinue = () => {},
  onBack,
}) => {
  const [selected, setSelected] = useState<CareSpaceOption>(initialOption);

  const handleSelect = (option: CareSpaceOption) => {
    setSelected(option);
    onSelectOption?.(option);
  };

  return (
    <View style={styles.container} testID="care-space-choice-screen">
      <OnboardingProgress step={2} progressPercent={30} />
      <View style={styles.header}>
        <Text variant="titleLarge" style={styles.title}>
          Espacio de Cuidado
        </Text>
        <Text variant="bodyLarge" colorRole="muted" style={styles.subtitle}>
          Un espacio de cuidado reúne el expediente y seguimiento de tus hijos con la colaboración de otros cuidadores familiares.
        </Text>
      </View>

      <View style={styles.optionsContainer}>
        <TouchableOpacity
          onPress={() => handleSelect('create')}
          accessibilityRole="button"
          accessibilityState={{ selected: selected === 'create' }}
          testID="create-option"
        >
          <Card style={[styles.optionCard, selected === 'create' && styles.selectedCard]}>
            <CardContent style={styles.cardContent}>
              <View style={styles.optionRow}>
                <Feather name="home" size={18} color="#0284C7" />
                <Text variant="bodyMedium" style={styles.boldText}>
                  Crear un nuevo espacio de cuidado
                </Text>
              </View>
              <Text variant="caption" colorRole="muted">
                Ideal si eres el administrador principal de la salud de tu familia.
              </Text>
            </CardContent>
          </Card>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => handleSelect('join')}
          accessibilityRole="button"
          accessibilityState={{ selected: selected === 'join' }}
          testID="join-option"
        >
          <Card style={[styles.optionCard, selected === 'join' && styles.selectedCard]}>
            <CardContent style={styles.cardContent}>
              <View style={styles.optionRow}>
                <Feather name="mail" size={18} color="#0284C7" />
                <Text variant="bodyMedium" style={styles.boldText}>
                  Unirme con código de invitación
                </Text>
              </View>
              <Text variant="caption" colorRole="muted">
                Si otro tutor o familiar ya creó un espacio y te compartió un código de acceso.
              </Text>
            </CardContent>
          </Card>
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
          onPress={onContinue}
          variant="default"
          fullWidth
          testID="continue-button"
        >
          Continuar
        </Button>
      </View>
    </View>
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
    gap: 16,
    marginVertical: 24,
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
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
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

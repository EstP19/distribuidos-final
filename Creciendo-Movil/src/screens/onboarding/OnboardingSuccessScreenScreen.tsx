import React, { useRef } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Text, View, useCreciendoTheme } from '../../ui';

export interface OnboardingSuccessScreenScreenProps {
  childName?: string;
  careSpaceName?: string;
  onClearDraft?: () => void;
  onGoToDashboard?: () => void;
}

export const OnboardingSuccessScreenScreen: React.FC<OnboardingSuccessScreenScreenProps> = ({
  childName,
  careSpaceName,
  onClearDraft,
  onGoToDashboard,
}) => {
  const theme = useCreciendoTheme();
  const hasConfirmedContext = Boolean(childName?.trim() && careSpaceName?.trim());
  const hasContinued = useRef(false);

  const handleContinue = () => {
    if (!hasConfirmedContext || hasContinued.current) return;

    hasContinued.current = true;
    onClearDraft?.();
    onGoToDashboard?.();
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.content}
        testID="onboarding-success-screen"
      >
        {hasConfirmedContext ? (
          <>
            <View style={styles.hero} accessibilityRole="header">
              <Text variant="titleLarge" style={styles.celebration} accessibilityLabel="Perfil creado">
                ✓
              </Text>
              <Text variant="titleLarge" style={styles.title} accessibilityRole="header">
                ¡Perfil creado con éxito!
              </Text>
              <Text variant="bodyLarge" colorRole="muted" style={styles.subtitle}>
                Ya puedes empezar a seguir el crecimiento de
              </Text>
            </View>

            <View variant="surface" style={styles.confirmationCard} accessibilityRole="summary">
              <Text variant="bodyMedium" colorRole="muted">
                Niño/a
              </Text>
              <Text variant="titleMedium" style={styles.confirmedValue} selectable>
                {childName}
              </Text>
              <Text variant="bodyMedium" colorRole="muted" style={styles.spaceLabel}>
                Espacio de cuidado
              </Text>
              <Text variant="titleMedium" style={styles.confirmedValue} selectable>
                {careSpaceName}
              </Text>
            </View>

            <Button
              onPress={handleContinue}
              variant="default"
              size="lg"
              fullWidth
              accessibilityLabel="Ir al panel principal"
              testID="go-to-dashboard-button"
            >
              Ir al panel principal
            </Button>
          </>
        ) : (
          <View style={styles.emptyState} accessibilityRole="alert">
            <Text variant="titleMedium" style={styles.title} accessibilityRole="header">
              No pudimos confirmar el perfil creado.
            </Text>
            <Text variant="bodyLarge" colorRole="muted" style={styles.subtitle}>
              Conservamos tu registro para que puedas reintentarlo de forma segura.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'space-between',
    gap: 24,
    padding: 24,
  },
  hero: {
    alignItems: 'center',
    gap: 12,
    paddingTop: 48,
  },
  celebration: {
    alignItems: 'center',
    borderRadius: 48,
    fontSize: 52,
    lineHeight: 96,
    textAlign: 'center',
    width: 96,
  },
  title: {
    fontWeight: '700',
    textAlign: 'center',
  },
  subtitle: {
    lineHeight: 24,
    textAlign: 'center',
  },
  confirmationCard: {
    borderRadius: 16,
    gap: 8,
    padding: 20,
  },
  spaceLabel: {
    marginTop: 12,
  },
  confirmedValue: {
    fontWeight: '700',
  },
  emptyState: {
    alignItems: 'center',
    flex: 1,
    gap: 12,
    justifyContent: 'center',
  },
});

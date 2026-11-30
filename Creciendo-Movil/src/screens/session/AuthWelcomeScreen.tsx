import React from 'react';
import { StyleSheet, View as RNView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Text, useCreciendoTheme } from '../../ui';
import { CreciendoPlantLogo } from '../../ui/native-auth-icons';

export interface AuthWelcomeScreenProps {
  onNavigateSignIn?: () => void;
  onNavigateSignUp?: () => void;
}

export const AuthWelcomeScreen: React.FC<AuthWelcomeScreenProps> = ({
  onNavigateSignIn,
  onNavigateSignUp,
}) => {
  const theme = useCreciendoTheme();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]} testID="auth-welcome-screen">
      <RNView style={styles.container}>
        <RNView
          style={[
            styles.card,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
            },
          ]}
        >
          <RNView style={styles.logoSlot}>
            <CreciendoPlantLogo />
          </RNView>

          <RNView style={styles.textGroup}>
            <Text variant="bodyLarge" style={[styles.subtitle, { color: theme.textMuted }]}>
              Tu espacio para crecer día a día
            </Text>
          </RNView>

          <RNView style={styles.buttonGroup}>
            <Button
              onPress={onNavigateSignIn}
              variant="default"
              fullWidth
              style={styles.primaryButton}
              testID="welcome-sign-in-button"
            >
              Iniciar Sesión
            </Button>

            <Button
              onPress={onNavigateSignUp}
              variant="outline"
              fullWidth
              style={styles.secondaryButton}
              testID="welcome-sign-up-button"
            >
              Crear una cuenta nueva
            </Button>
          </RNView>
        </RNView>
      </RNView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 28,
    borderWidth: 1,
    paddingHorizontal: 24,
    paddingVertical: 36,
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 6,
  },
  logoSlot: {
    marginBottom: 24,
  },
  textGroup: {
    alignItems: 'center',
    marginBottom: 32,
    gap: 6,
  },
  title: {
    fontWeight: '800',
    fontSize: 24,
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
  },
  buttonGroup: {
    width: '100%',
    gap: 12,
  },
  primaryButton: {
    height: 50,
    borderRadius: 14,
    backgroundColor: '#0284C7',
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  secondaryButton: {
    height: 50,
    borderRadius: 14,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
});

import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { Button, Input, Text, View } from '../../ui';
import { AuthScreenFrame } from '../../modules/session/components/AuthScreenFrame';
import { useAuthForm } from '../../modules/session/hooks/useAuthForm';
import { useCooldown } from '../../modules/session/hooks/useCooldown';

export interface ForgotPasswordScreenScreenProps {
  onRequestPasswordReset?: (email: string) => Promise<void>;
  onNavigateSignIn?: () => void;
  onBack?: () => void;
}

export const ForgotPasswordScreenScreen: React.FC<ForgotPasswordScreenScreenProps> = ({
  onRequestPasswordReset,
  onNavigateSignIn,
  onBack,
}) => {
  const { secondsLeft, isRunning, start: startCooldown } = useCooldown(0);

  const { values, setValue, loading, error, isSuccess, handleSubmit } = useAuthForm({
    initialValues: { email: '' },
    validate: ({ email }) => {
      const trimmedEmail = email.trim();
      if (!trimmedEmail || !trimmedEmail.includes('@')) {
        return 'Por favor ingresa un correo electrónico válido.';
      }
      return null;
    },
    onSubmit: async ({ email }) => {
      if (onRequestPasswordReset) {
        await onRequestPasswordReset(email.trim());
      }
      startCooldown(60);
    },
  });

  if (isSuccess) {
    return (
      <AuthScreenFrame
        title="Instrucciones enviadas"
        subtitle="Revisa tu correo electrónico"
        onBack={onNavigateSignIn}
        testID="forgot-password-sent-frame"
      >
        <View style={styles.sentContainer}>
          <Text variant="bodyLarge" style={styles.sentText}>
            Si existe una cuenta asociada a <Text style={styles.boldEmail}>{values.email}</Text>, hemos enviado
            un enlace seguro para restablecer tu contraseña.
          </Text>

          <Button
            onPress={handleSubmit}
            disabled={isRunning || loading}
            variant="outline"
            fullWidth
            testID="resend-button"
          >
            {isRunning ? `Reenviar en ${secondsLeft}s` : 'Reenviar instrucciones'}
          </Button>

          <Button onPress={onNavigateSignIn} variant="default" fullWidth style={styles.returnButton}>
            Volver a Iniciar Sesión
          </Button>
        </View>
      </AuthScreenFrame>
    );
  }

  return (
    <AuthScreenFrame
      title="Recuperar Contraseña"
      subtitle="Te enviaremos las instrucciones de recuperación por correo"
      error={error}
      onBack={onBack || onNavigateSignIn}
      testID="forgot-password-screen"
      footer={
        <View style={styles.footerRow}>
          <TouchableOpacity onPress={onNavigateSignIn} accessibilityRole="button" disabled={loading}>
            <Text variant="bodyMedium" colorRole="action" style={styles.linkText}>
              Volver a Iniciar Sesión
            </Text>
          </TouchableOpacity>
        </View>
      }
    >
      <View style={styles.formContainer}>
        <Input
          label="Correo Electrónico"
          value={values.email}
          onChangeText={(val) => setValue('email', val)}
          placeholder="tu@correo.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          editable={!loading}
          testID="email-input"
        />

        <Button
          onPress={handleSubmit}
          loading={loading}
          disabled={loading}
          variant="default"
          fullWidth
          style={styles.submitButton}
          testID="submit-button"
        >
          {loading ? 'Enviando...' : 'Enviar Instrucciones'}
        </Button>
      </View>
    </AuthScreenFrame>
  );
};

const styles = StyleSheet.create({
  formContainer: {
    gap: 16,
  },
  submitButton: {
    marginTop: 8,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  linkText: {
    fontWeight: '600',
  },
  sentContainer: {
    gap: 20,
    alignItems: 'center',
  },
  sentText: {
    lineHeight: 24,
    textAlign: 'center',
  },
  boldEmail: {
    fontWeight: '700',
  },
  returnButton: {
    marginTop: 8,
  },
});

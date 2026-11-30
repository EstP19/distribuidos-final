import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { Button, Input, Text, View } from '../../ui';
import { AuthScreenFrame } from '../../modules/session/components/AuthScreenFrame';
import { useAuthForm } from '../../modules/session/hooks/useAuthForm';
import { useCooldown } from '../../modules/session/hooks/useCooldown';

export interface MagicLinkScreenScreenProps {
  onRequestMagicLink?: (email: string) => Promise<void>;
  onNavigateSignIn?: () => void;
}

export const MagicLinkScreenScreen: React.FC<MagicLinkScreenScreenProps> = ({
  onRequestMagicLink,
  onNavigateSignIn,
}) => {
  const { secondsLeft, isRunning, start: startCooldown, reset: resetCooldown } = useCooldown(0);

  const { values, setValue, loading, error, isSuccess, setIsSuccess, handleSubmit } = useAuthForm({
    initialValues: { email: '' },
    validate: ({ email }) => {
      const trimmedEmail = email.trim();
      if (!trimmedEmail || !trimmedEmail.includes('@')) {
        return 'Por favor ingresa un correo electrónico válido.';
      }
      return null;
    },
    onSubmit: async ({ email }) => {
      if (onRequestMagicLink) {
        await onRequestMagicLink(email.trim());
      }
      startCooldown(60);
    },
  });

  if (isSuccess) {
    return (
      <AuthScreenFrame
        title="¡Enlace enviado!"
        subtitle="Revisa tu bandeja de entrada"
        testID="magic-link-sent-frame"
      >
        <View style={styles.sentContainer}>
          <Text variant="bodyLarge" style={styles.sentText}>
            Enviamos un enlace mágico de acceso a <Text style={styles.boldEmail}>{values.email}</Text>. Toca el
            enlace en tu dispositivo para ingresar sin contraseña.
          </Text>

          <Button
            onPress={handleSubmit}
            disabled={isRunning || loading}
            variant="outline"
            fullWidth
            testID="resend-button"
          >
            {isRunning ? `Reenviar en ${secondsLeft}s` : 'Reenviar enlace mágico'}
          </Button>

          <TouchableOpacity
            onPress={() => {
              setIsSuccess(false);
              resetCooldown();
            }}
            accessibilityRole="button"
            style={styles.changeEmailButton}
          >
            <Text variant="caption" colorRole="action">
              Usar otro correo electrónico
            </Text>
          </TouchableOpacity>
        </View>
      </AuthScreenFrame>
    );
  }

  return (
    <AuthScreenFrame
      title="Enlace Mágico"
      subtitle="Inicia sesión sin contraseña mediante un enlace a tu correo"
      error={error}
      testID="magic-link-screen"
      footer={
        <View style={styles.footerRow}>
          <TouchableOpacity onPress={onNavigateSignIn} accessibilityRole="button" disabled={loading}>
            <Text variant="bodyMedium" colorRole="action" style={styles.linkText}>
              Volver a Iniciar Sesión con contraseña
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
          {loading ? 'Enviando enlace...' : 'Enviar Enlace Mágico'}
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
  changeEmailButton: {
    marginTop: 8,
  },
});

import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { Button, Input, Text, View } from '../../ui';
import { AuthScreenFrame } from '../../modules/session/components/AuthScreenFrame';
import { useAuthForm } from '../../modules/session/hooks/useAuthForm';

export interface ResetPasswordScreenScreenProps {
  isValidRecoverySession?: boolean;
  onResetPassword?: (newPassword: string) => Promise<void>;
  onNavigateSignIn?: () => void;
  onNavigateForgotPassword?: () => void;
}

export const ResetPasswordScreenScreen: React.FC<ResetPasswordScreenScreenProps> = ({
  isValidRecoverySession = true,
  onResetPassword,
  onNavigateSignIn,
  onNavigateForgotPassword,
}) => {
  const { values, setValue, loading, error, isSuccess, handleSubmit } = useAuthForm({
    initialValues: { newPassword: '', confirmPassword: '' },
    validate: ({ newPassword, confirmPassword }) => {
      if (!newPassword || newPassword.length < 8) {
        return 'La nueva contraseña debe tener al menos 8 caracteres.';
      }
      if (newPassword !== confirmPassword) {
        return 'Las contraseñas no coinciden.';
      }
      return null;
    },
    onSubmit: async ({ newPassword }) => {
      if (!onResetPassword) return;
      await onResetPassword(newPassword);
    },
  });

  if (!isValidRecoverySession) {
    return (
      <AuthScreenFrame
        title="Enlace Expirado o Inválido"
        subtitle="El enlace de recuperación ya no es válido"
        testID="reset-password-invalid-frame"
      >
        <View style={styles.invalidContainer}>
          <Text variant="bodyLarge" style={styles.invalidText}>
            El enlace para restablecer tu contraseña ha expirado o ya fue utilizado. Por favor solicita
            un nuevo enlace de recuperación.
          </Text>
          <Button onPress={onNavigateForgotPassword} variant="default" fullWidth style={styles.submitButton}>
            Solicitar Nuevo Enlace
          </Button>
        </View>
      </AuthScreenFrame>
    );
  }

  if (isSuccess) {
    return (
      <AuthScreenFrame
        title="¡Contraseña Actualizada!"
        subtitle="Tu contraseña ha sido cambiada exitosamente"
        testID="reset-password-success-frame"
      >
        <View style={styles.invalidContainer}>
          <Text variant="bodyLarge" style={styles.invalidText}>
            Ahora puedes iniciar sesión en Creciendo utilizando tu nueva contraseña.
          </Text>
          <Button onPress={onNavigateSignIn} variant="default" fullWidth style={styles.submitButton}>
            Ir a Iniciar Sesión
          </Button>
        </View>
      </AuthScreenFrame>
    );
  }

  return (
    <AuthScreenFrame
      title="Restablecer Contraseña"
      subtitle="Ingresa tu nueva contraseña para actualizar tu cuenta"
      error={error}
      testID="reset-password-screen"
      footer={
        <View style={styles.footerRow}>
          <TouchableOpacity onPress={onNavigateSignIn} accessibilityRole="button" disabled={loading}>
            <Text variant="bodyMedium" colorRole="action" style={styles.linkText}>
              Cancelar y volver a Iniciar Sesión
            </Text>
          </TouchableOpacity>
        </View>
      }
    >
      <View style={styles.formContainer}>
        <Input
          label="Nueva Contraseña"
          value={values.newPassword}
          onChangeText={(val) => setValue('newPassword', val)}
          placeholder="Mínimo 8 caracteres"
          secureTextEntry
          editable={!loading}
          testID="new-password-input"
        />

        <Input
          label="Confirmar Nueva Contraseña"
          value={values.confirmPassword}
          onChangeText={(val) => setValue('confirmPassword', val)}
          placeholder="Repite tu nueva contraseña"
          secureTextEntry
          editable={!loading}
          testID="confirm-new-password-input"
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
          {loading ? 'Guardando...' : 'Guardar Nueva Contraseña'}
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
  invalidContainer: {
    gap: 20,
    alignItems: 'center',
  },
  invalidText: {
    lineHeight: 24,
    textAlign: 'center',
  },
});

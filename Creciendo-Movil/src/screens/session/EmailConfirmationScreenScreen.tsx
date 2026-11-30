import React from 'react';
import { StyleSheet } from 'react-native';
import { Button, Text, View } from '../../ui';
import { AuthScreenFrame } from '../../modules/session/components/AuthScreenFrame';

export type ConfirmationStatus = 'confirmed' | 'already_confirmed' | 'expired' | 'malformed';

export interface EmailConfirmationScreenScreenProps {
  status?: ConfirmationStatus;
  onNavigateSignIn?: () => void;
  onNavigateResend?: () => void;
}

export const EmailConfirmationScreenScreen: React.FC<EmailConfirmationScreenScreenProps> = ({
  status = 'confirmed',
  onNavigateSignIn,
  onNavigateResend,
}) => {
  const getHeaderInfo = () => {
    switch (status) {
      case 'confirmed':
        return {
          title: '¡Correo Confirmado!',
          subtitle: 'Tu cuenta ha sido verificada exitosamente',
          message: 'Gracias por verificar tu correo electrónico. Ya puedes continuar con la configuración de tu perfil.',
          buttonText: 'Continuar a Iniciar Sesión',
          onPress: onNavigateSignIn,
        };
      case 'already_confirmed':
        return {
          title: 'Correo Ya Verificado',
          subtitle: 'Tu dirección de correo ya estaba confirmada',
          message: 'Esta cuenta de guardián ya se encuentra activa. Inicia sesión para continuar.',
          buttonText: 'Ir a Iniciar Sesión',
          onPress: onNavigateSignIn,
        };
      case 'expired':
        return {
          title: 'Enlace Expirado',
          subtitle: 'El enlace de confirmación ha caducado',
          message: 'El enlace de verificación que abriste expiró por seguridad. Puedes solicitar un nuevo correo.',
          buttonText: 'Solicitar Nuevo Enlace',
          onPress: onNavigateResend,
        };
      case 'malformed':
      default:
        return {
          title: 'Enlace Inválido',
          subtitle: 'No se pudo procesar la verificación',
          message: 'El formato del enlace no es reconocido o está incompleto.',
          buttonText: 'Volver a Iniciar Sesión',
          onPress: onNavigateSignIn,
        };
    }
  };

  const info = getHeaderInfo();

  return (
    <AuthScreenFrame title={info.title} subtitle={info.subtitle} testID="email-confirmation-screen">
      <View style={styles.container}>
        <Text variant="bodyLarge" style={styles.messageText}>
          {info.message}
        </Text>

        <Button onPress={info.onPress} variant="default" fullWidth style={styles.actionButton}>
          {info.buttonText}
        </Button>
      </View>
    </AuthScreenFrame>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 24,
    alignItems: 'center',
  },
  messageText: {
    lineHeight: 24,
    textAlign: 'center',
  },
  actionButton: {
    marginTop: 8,
  },
});

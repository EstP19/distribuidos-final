import React from 'react';
import { StyleSheet } from 'react-native';
import { Button, Text, View } from '../../ui';
import { AuthScreenFrame } from '../../modules/session/components/AuthScreenFrame';

export interface SessionExpiredScreenScreenProps {
  onReauthenticate?: () => void;
}

export const SessionExpiredScreenScreen: React.FC<SessionExpiredScreenScreenProps> = ({
  onReauthenticate,
}) => {
  return (
    <AuthScreenFrame
      title="Sesión Expirada"
      subtitle="Tu sesión ha caducado por motivos de seguridad"
      testID="session-expired-screen"
    >
      <View style={styles.container}>
        <Text variant="bodyLarge" style={styles.messageText}>
          Por la seguridad de la información clínica y de tu familia, las sesiones inactivas caducan
          automáticamente. Por favor inicia sesión de nuevo para continuar.
        </Text>

        <Button
          onPress={onReauthenticate}
          variant="default"
          fullWidth
          style={styles.actionButton}
          testID="reauthenticate-button"
        >
          Iniciar Sesión Nuevamente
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

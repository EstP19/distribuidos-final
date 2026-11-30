import React from 'react';
import { StyleSheet } from 'react-native';
import { Card, CardContent, Text, View } from '../../../ui';

export interface ChatSafetyBoundaryProps {
  isEmergency?: boolean;
  emergencyMessage?: string;
  children: React.ReactNode;
}

export const ChatSafetyBoundary: React.FC<ChatSafetyBoundaryProps> = ({
  isEmergency = false,
  emergencyMessage,
  children,
}) => {
  return (
    <View testID="chat-safety-boundary" style={styles.container}>
      <Card style={styles.disclaimerCard}>
        <CardContent style={styles.disclaimerContent}>
          <Text variant="caption" style={styles.disclaimerText}>
            ℹ️ Orientación educativa. No sustituye la consulta médica pediátrica ni emite diagnósticos.
          </Text>
        </CardContent>
      </Card>

      {isEmergency ? (
        <Card testID="chat-safety-emergency-banner" style={styles.emergencyCard}>
          <CardContent style={styles.emergencyContent}>
            <Text variant="titleMedium" style={styles.emergencyTitle}>
              🚨 Interrupción de Seguridad: Atención Inmediata Requerida
            </Text>
            <Text variant="bodyLarge" style={styles.emergencyText}>
              {emergencyMessage ||
                'Se detectaron signos de alarma. Por favor diríjase de inmediato al servicio de urgencias médicas más cercano.'}
            </Text>
          </CardContent>
        </Card>
      ) : null}

      <View style={styles.childrenContainer}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  disclaimerCard: {
    backgroundColor: '#FEF3C7',
    borderColor: '#F59E0B',
    borderRadius: 0,
    borderWidth: 0,
    borderBottomWidth: 1,
  },
  disclaimerContent: {
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  disclaimerText: {
    color: '#78350F',
    fontSize: 11,
    textAlign: 'center',
  },
  emergencyCard: {
    backgroundColor: '#FEF2F2',
    borderColor: '#DC2626',
    borderWidth: 2,
    margin: 12,
    borderRadius: 12,
  },
  emergencyContent: {
    padding: 14,
    gap: 6,
  },
  emergencyTitle: {
    color: '#991B1B',
    fontWeight: '700',
  },
  emergencyText: {
    color: '#7F1D1D',
    fontWeight: '600',
  },
  childrenContainer: {
    flex: 1,
  },
});

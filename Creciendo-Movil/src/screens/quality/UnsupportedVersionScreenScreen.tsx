import React from 'react';
import { StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Card, CardContent, Text, View } from '../../ui';

export interface UnsupportedVersionScreenScreenProps {
  currentVersion?: string;
  minSupportedVersion?: string;
}

export const UnsupportedVersionScreenScreen: React.FC<UnsupportedVersionScreenScreenProps> = ({
  currentVersion = '1.0.0',
  minSupportedVersion = '1.1.0',
}) => {
  return (
    <View testID="unsupported-version-screen" style={styles.container}>
      <Card style={styles.card}>
        <CardContent style={styles.content}>
          <View style={styles.titleRow}>
            <Feather name="smartphone" size={24} color="#0284C7" />
            <Text variant="titleLarge" style={styles.title}>
              Actualización Requerida
            </Text>
          </View>
          <Text variant="bodyLarge" style={styles.description}>
            Para garantizar la seguridad clínica y el correcto funcionamiento de las funciones asistidas por Creciendo IA, debes actualizar la aplicación Creciendo.
          </Text>
          <View style={styles.versionBox}>
            <Text variant="caption" colorRole="muted">
              Versión actual: {currentVersion}
            </Text>
            <Text variant="caption" colorRole="muted">
              Versión mínima requerida: {minSupportedVersion}
            </Text>
          </View>
        </CardContent>
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
  },
  content: {
    padding: 20,
    gap: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    justifyContent: 'center',
  },
  title: {
    color: '#0F172A',
    fontWeight: '700',
    textAlign: 'center',
  },
  description: {
    color: '#334155',
    textAlign: 'center',
    lineHeight: 22,
  },
  versionBox: {
    backgroundColor: '#F1F5F9',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    gap: 4,
  },
});

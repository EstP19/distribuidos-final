import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Button, Card, CardContent, Text, View } from '../../ui';

export interface ConsentOverviewScreenScreenProps {
  onContinue?: () => void;
  onBack?: () => void;
}

export const ConsentOverviewScreenScreen: React.FC<ConsentOverviewScreenScreenProps> = ({
  onContinue,
  onBack,
}) => {
  return (
    <View style={styles.container} testID="consent-overview-screen">
      <View style={styles.header}>
        <Text variant="titleLarge" style={styles.title}>
          Uso de Datos y Transparencia
        </Text>
        <Text variant="bodyLarge" colorRole="muted" style={styles.subtitle}>
          En Creciendo nos tomamos en serio la privacidad de los datos de salud de tus hijos.
        </Text>
      </View>

      <View style={styles.cardsContainer}>
        <Card style={styles.infoCard}>
          <CardContent style={styles.cardContent}>
            <View style={styles.titleRow}>
              <Feather name="shield" size={18} color="#0284C7" />
              <Text variant="bodyMedium" style={styles.boldText}>
                Protección de Datos Clínicos
              </Text>
            </View>
            <Text variant="caption" colorRole="muted">
              Los registros de crecimiento, vacunas y síntomas solo son accesibles por miembros autorizados de tu espacio de cuidado.
            </Text>
          </CardContent>
        </Card>

        <Card style={styles.infoCard}>
          <CardContent style={styles.cardContent}>
            <View style={styles.titleRow}>
              <Feather name="slash" size={18} color="#0284C7" />
              <Text variant="bodyMedium" style={styles.boldText}>
                Sin Venta de Datos ni Publicidad
              </Text>
            </View>
            <Text variant="caption" colorRole="muted">
              Nunca vendemos ni comercializamos información personal a terceros o anunciantes.
            </Text>
          </CardContent>
        </Card>

        <Card style={styles.infoCard}>
          <CardContent style={styles.cardContent}>
            <View style={styles.titleRow}>
              <Feather name="cpu" size={18} color="#0284C7" />
              <Text variant="bodyMedium" style={styles.boldText}>
                IA para Fines Educativos
              </Text>
            </View>
            <Text variant="caption" colorRole="muted">
              Orientación y organización de datos para padres. No emite diagnósticos médicos ni sustituye la atención pediátrica profesional.
            </Text>
          </CardContent>
        </Card>

        <Card style={styles.infoCard}>
          <CardContent style={styles.cardContent}>
            <View style={styles.titleRow}>
              <Feather name="key" size={18} color="#0284C7" />
              <Text variant="bodyMedium" style={styles.boldText}>
                Control Total del Guardián
              </Text>
            </View>
            <Text variant="caption" colorRole="muted">
              Puedes revocar el acceso, exportar tus datos o eliminar el espacio de cuidado en cualquier momento.
            </Text>
          </CardContent>
        </Card>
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
          Revisar Términos y Consentimiento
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
  cardsContainer: {
    gap: 16,
    marginVertical: 24,
  },
  infoCard: {
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0',
  },
  cardContent: {
    gap: 4,
  },
  titleRow: {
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

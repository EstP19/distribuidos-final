import React from 'react';
import { StyleSheet } from 'react-native';
import { Button, Card, CardContent, Text, useCreciendoTheme, View } from '../../ui';

export type NoChildScreenStatus = 'empty' | 'loading' | 'unauthorized' | 'revoked' | 'error';

export interface NoChildScreenScreenProps {
  status?: NoChildScreenStatus;
  careSpaceName?: string;
  onAddChild?: () => void;
  onRetry?: () => void;
}

export const NoChildScreenScreen: React.FC<NoChildScreenScreenProps> = ({
  status = 'empty',
  careSpaceName,
  onAddChild,
  onRetry,
}) => {
  const theme = useCreciendoTheme();
  const isLoading = status === 'loading';
  const canCreate = status === 'empty';
  const title = canCreate ? 'Sin expediente activo' : status === 'loading' ? 'Cargando expedientes' : 'No se puede mostrar el expediente';
  const description = canCreate
    ? careSpaceName
      ? `Aún no hay un niño registrado en ${careSpaceName}.`
      : 'Aún no hay un niño registrado en este espacio de cuidado.'
    : status === 'loading'
      ? 'Estamos verificando los expedientes autorizados.'
      : 'No podemos confirmar un expediente disponible en este momento. Intenta nuevamente.';

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]} testID="no-child-screen">
      <View style={styles.header}>
        <Text variant="titleLarge" colorRole="primary" style={styles.title}>
          {title}
        </Text>
        <Text variant="bodyLarge" colorRole="muted" style={styles.subtitle}>
          {description}
        </Text>
      </View>

      <Card style={[styles.emptyCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
        <CardContent style={styles.cardContent}>
          <Text variant="bodyMedium" colorRole="primary" style={styles.cardTitle}>
            {canCreate ? 'Registra un expediente para comenzar' : 'Tu información permanece protegida'}
          </Text>
          <Text variant="bodyMedium" colorRole="muted">
            {canCreate
              ? 'El seguimiento se habilita después de que el backend confirme el registro del niño y sus permisos.'
              : 'No mostraremos información clínica mientras no podamos verificar el acceso.'}
          </Text>
        </CardContent>
      </Card>

      <View style={styles.footer}>
        {isLoading ? (
          <Text variant="bodyMedium" colorRole="muted" accessibilityRole="alert">Verificando…</Text>
        ) : canCreate ? (
          <Button onPress={onAddChild} variant="default" fullWidth testID="add-child-button">
            Crear expediente de niño/a
          </Button>
        ) : (
          <Button onPress={onRetry} variant="outline" fullWidth testID="retry-child-button">
            Reintentar
          </Button>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'space-between',
  },
  header: {
    marginTop: 32,
    gap: 8,
  },
  title: {
    fontWeight: '700',
  },
  subtitle: {
    lineHeight: 22,
  },
  emptyCard: {
    marginVertical: 24,
  },
  cardContent: {
    gap: 8,
  },
  cardTitle: {
    fontWeight: '600',
  },
  footer: {
    marginBottom: 16,
  },
});

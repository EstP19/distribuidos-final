import React from 'react';
import { StyleSheet } from 'react-native';
import { Button } from '../../../ui/button';
import { Card, CardContent } from '../../../ui/card';
import { Text } from '../../../ui/text';

export interface ImmunizationUnavailableProps {
  reason?: 'MISSING_PACKAGE' | 'EXPIRED_PACKAGE' | 'UNSUPPORTED_COUNTRY' | 'NETWORK_ERROR';
  onRetry?: () => void;
}

export function ImmunizationUnavailable({
  reason = 'MISSING_PACKAGE',
  onRetry,
}: ImmunizationUnavailableProps): React.JSX.Element {
  let titleText = 'Esquema de Vacunación No Disponible';
  let messageText =
    'No fue posible obtener la información del paquete oficial de vacunación para esta jurisdicción. Consulte a su pediatra para validar el esquema de vacunación del niño(a).';

  if (reason === 'EXPIRED_PACKAGE') {
    titleText = 'Paquete de Vacunación Desactualizado';
    messageText =
      'El paquete oficial de reglas de vacunación expiró y se encuentra en actualización. Consulte con su profesional de salud.';
  } else if (reason === 'NETWORK_ERROR') {
    titleText = 'Error de Conexión';
    messageText =
      'No se pudo conectar con el servidor para verificar el esquema de vacunación actual. Verifique su conexión e intente nuevamente.';
  }

  return (
    <Card style={styles.cardContainer} testID="immunization-unavailable-card">
      <CardContent style={styles.cardContent}>
        <Text style={styles.titleText}>{titleText}</Text>
        <Text style={styles.messageText}>{messageText}</Text>

        <Text style={styles.safetyNote}>
          La aplicación no calcula ni adivina esquemas de vacunación sin la validación del servidor oficial.
        </Text>

        {onRetry ? (
          <Button testID="retry-unavailable-btn" variant="outline" onPress={onRetry}>
            Reintentar Obtención de Esquema
          </Button>
        ) : null}
      </CardContent>
    </Card>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FCA5A5',
    borderWidth: 1,
    padding: 16,
    margin: 16,
  },
  cardContent: {
    gap: 12,
  },
  titleText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#991B1B',
  },
  messageText: {
    fontSize: 13,
    color: '#7F1D1D',
    lineHeight: 18,
  },
  safetyNote: {
    fontSize: 11,
    color: '#B91C1C',
    fontStyle: 'italic',
  },
});

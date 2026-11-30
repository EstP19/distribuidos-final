import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, CardContent } from '../../../ui/card';
import { Text } from '../../../ui/text';

export type DevelopmentAbstentionReason =
  | 'DIAGNOSTIC_REQUEST'
  | 'OUT_OF_SCOPE_CONCERN'
  | 'MISSING_CLINICAL_PACKAGE'
  | 'INSUFFICIENT_DATA';

export interface DevelopmentAbstentionProps {
  reason: DevelopmentAbstentionReason;
  customMessage?: string;
}

export function DevelopmentAbstention({
  reason,
  customMessage,
}: DevelopmentAbstentionProps): React.JSX.Element {
  const getAbstentionContent = () => {
    switch (reason) {
      case 'DIAGNOSTIC_REQUEST':
        return {
          title: 'Abstención Clínica — Solicitud Diagnóstica Fuera de Alcance',
          description:
            customMessage ||
            'La evaluación diagnóstica de desarrollo o diagnóstico de retraso requiere la administración directa y presencial de instrumentos clínicos por parte de un profesional de la salud.',
          actionText:
            'Consulte a su pediatra para realizar un chequeo presencial de Crecimiento y Desarrollo.',
        };
      case 'OUT_OF_SCOPE_CONCERN':
        return {
          title: 'Abstención Clínica — Inquietud no Algorítmica',
          description:
            customMessage ||
            'Esta aplicación no emite juicios clínicos ni interpretaciones ante signos o dudas complejas expresadas por los cuidadores.',
          actionText:
            'Le recomendamos programar una cita médica de valoración profesional con el pediatra tratante.',
        };
      case 'MISSING_CLINICAL_PACKAGE':
        return {
          title: 'Información No Disponible',
          description:
            customMessage ||
            'El paquete de datos educativos de desarrollo para esta edad o regla no se encuentra disponible actualmente.',
          actionText:
            'Verifique su conexión o vuelva a intentar más tarde. Si tiene dudas, consulte a su pediatra.',
        };
      case 'INSUFFICIENT_DATA':
        return {
          title: 'Datos Insuficientes',
          description:
            customMessage ||
            'No se cuenta con suficientes registros u observaciones para mostrar sugerencias educativas.',
          actionText: 'Continúe documentando las observaciones del día a día.',
        };
    }
  };

  const content = getAbstentionContent();

  return (
    <Card style={styles.card} testID="development-abstention">
      <CardContent style={styles.cardContent}>
        <Text style={styles.title}>{content.title}</Text>
        <Text style={styles.description}>{content.description}</Text>

        <View style={styles.actionBox}>
          <Text style={styles.actionText}>{content.actionText}</Text>
        </View>

        <Text style={styles.invariableNotice}>
          Invariante de Seguridad Pediátrica: Creciendo jamás emite diagnósticos médicos, prescripciones o clasificaciones de retraso. En caso de duda sobre la salud de su hijo, consulte a un profesional médico.
        </Text>
      </CardContent>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FCD34D',
    borderWidth: 1,
    borderRadius: 12,
  },
  cardContent: {
    padding: 16,
    gap: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: '#92400E',
  },
  description: {
    fontSize: 13,
    color: '#78350F',
    lineHeight: 18,
  },
  actionBox: {
    backgroundColor: '#FEF3C7',
    borderColor: '#FDE68A',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#B45309',
    lineHeight: 16,
  },
  invariableNotice: {
    fontSize: 11,
    color: '#92400E',
    fontStyle: 'italic',
    lineHeight: 15,
  },
});

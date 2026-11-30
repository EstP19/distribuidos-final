import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '../../../ui/text';

export type MeasurementStatusCode = 'ACCEPTED' | 'PENDING_VERIFICATION' | 'INVALID_REJECTED';

export interface MeasurementStatusesProps {
  status: MeasurementStatusCode;
  activeChildName?: string;
  rejectionReason?: string;
  sourceLabel?: string;
  sourceVersion?: string;
}

export function MeasurementStatuses({
  status,
  activeChildName,
  rejectionReason,
  sourceLabel,
  sourceVersion,
}: MeasurementStatusesProps): React.JSX.Element {
  const getStatusConfig = (code: MeasurementStatusCode) => {
    switch (code) {
      case 'ACCEPTED':
        return {
          bg: '#DCFCE7',
          borderColor: '#86EFAC',
          textColor: '#166534',
          title: 'Medición Aceptada',
          iconSymbol: '✓',
          description: 'La medición fue confirmada por el servicio y está disponible en el historial.',
        };
      case 'PENDING_VERIFICATION':
        return {
          bg: '#FEF3C7',
          borderColor: '#FDE68A',
          textColor: '#92400E',
          title: 'Pendiente de Confirmación',
          iconSymbol: '⏱',
          description: 'Esta medición proviene de un borrador u observación externa y requiere confirmación del tutor.',
        };
      case 'INVALID_REJECTED':
        return {
          bg: '#FEE2E2',
          borderColor: '#FCA5A5',
          textColor: '#991B1B',
          title: 'Medición no registrada',
          iconSymbol: '⚠️',
          description: rejectionReason ?? 'El servicio no pudo confirmar esta medición. Revisa la información e inténtalo nuevamente.',
        };
    }
  };

  const config = getStatusConfig(status);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: config.bg, borderColor: config.borderColor },
      ]}
      testID="measurement-status-card"
      accessibilityRole={status === 'INVALID_REJECTED' ? 'alert' : 'text'}
    >
      {activeChildName && (
        <Text style={[styles.context, { color: config.textColor }]} accessibilityLabel={`Niño activo: ${activeChildName}`}>
          Niño activo: {activeChildName}
        </Text>
      )}
      <View style={styles.headerRow}>
        <Text style={[styles.iconSymbol, { color: config.textColor }]} accessibilityLabel={`Estado: ${config.title}`}>
          {config.iconSymbol}
        </Text>
        <Text style={[styles.title, { color: config.textColor }]} testID="status-title">
          {config.title}
        </Text>
      </View>
      <Text style={[styles.description, { color: config.textColor }]} testID="status-description">
        {config.description}
      </Text>
      {sourceLabel && sourceVersion && (
        <Text style={[styles.source, { color: config.textColor }]}>Fuente: {sourceLabel} · {sourceVersion}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    gap: 6,
  },
  context: {
    fontSize: 13,
    fontWeight: '700',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconSymbol: {
    fontSize: 16,
    fontWeight: '700',
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
  },
  description: {
    fontSize: 12,
    lineHeight: 16,
  },
  source: {
    fontSize: 11,
    lineHeight: 15,
  },
});

import React from 'react';
import { StyleSheet } from 'react-native';
import { Button, Card, CardContent, Text, View } from '../../../ui';
import { registerWidgetPresenter } from './registry';

export interface GuardianConfirmationPayload {
  actionId?: string;
  title?: string;
  proposedSummary?: string;
  isConfirmed?: boolean;
}

export interface GuardianConfirmationWidgetProps {
  name: string;
  version: string;
  payload: GuardianConfirmationPayload;
  onConfirm?: (actionId: string) => void;
  onReject?: (actionId: string) => void;
}

export const GuardianConfirmationWidget: React.FC<GuardianConfirmationWidgetProps> = ({
  payload,
  onConfirm,
  onReject,
}) => {
  return (
    <Card testID="guardian-confirmation-widget" style={styles.card}>
      <CardContent style={styles.content}>
        <Text variant="titleMedium" style={styles.title}>
          {`📝 ${payload.title || 'Confirmación requerida'}`}
        </Text>

        {payload.proposedSummary ? (
          <Text variant="bodyMedium" style={styles.summaryText}>
            {payload.proposedSummary}
          </Text>
        ) : null}

        <Text variant="caption" colorRole="muted">
          Revisa el dato extraído antes de guardarlo en la historia de salud.
        </Text>

        <View style={styles.actionsRow}>
          {onReject ? (
            <Button
              variant="outline"
              size="default"
              onPress={() => payload.actionId && onReject(payload.actionId)}
              accessibilityLabel="Rechazar dato"
            >
              Descartar
            </Button>
          ) : null}
          <Button
            testID="confirm-action-button"
            variant="default"
            size="default"
            onPress={() => payload.actionId && onConfirm?.(payload.actionId)}
            accessibilityLabel="Confirmar dato"
          >
            Confirmar y Guardar
          </Button>
        </View>
      </CardContent>
    </Card>
  );
};

// Register in widget registry
registerWidgetPresenter('guardian_confirmation', '1.0.0', GuardianConfirmationWidget as any);
registerWidgetPresenter('guardian_confirmation', 'guardian.confirmation.v1', GuardianConfirmationWidget as any);
registerWidgetPresenter('guardian.confirmation.v1', 'guardian.confirmation.v1', GuardianConfirmationWidget as any);

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
    marginVertical: 4,
    borderRadius: 12,
  },
  content: {
    padding: 12,
    gap: 8,
  },
  title: {
    color: '#1D4ED8',
    fontWeight: '600',
  },
  summaryText: {
    color: '#1E40AF',
    fontWeight: '500',
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 4,
  },
});

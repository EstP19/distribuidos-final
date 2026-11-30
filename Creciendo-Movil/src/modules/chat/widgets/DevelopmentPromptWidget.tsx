import React from 'react';
import { StyleSheet } from 'react-native';
import { Card, CardContent, Text, View } from '../../../ui';
import { registerWidgetPresenter } from './registry';

export interface DevelopmentPromptPayload {
  domainName?: string;
  promptText?: string;
  ageRangeMonths?: string;
}

export interface DevelopmentPromptWidgetProps {
  name: string;
  version: string;
  payload: DevelopmentPromptPayload;
}

export const DevelopmentPromptWidget: React.FC<DevelopmentPromptWidgetProps> = ({
  payload,
}) => {
  return (
    <Card testID="development-prompt-widget" style={styles.card}>
      <CardContent style={styles.content}>
        <Text variant="titleMedium" style={styles.title}>
          {`🌱 Observación de Desarrollo${payload.domainName ? ` - ${payload.domainName}` : ''}`}
        </Text>

        {payload.ageRangeMonths ? (
          <Text variant="caption" colorRole="muted">
            {`Rango sugerido: ${payload.ageRangeMonths}`}
          </Text>
        ) : null}

        {payload.promptText ? (
          <Text variant="bodyMedium" style={styles.promptText}>
            {payload.promptText}
          </Text>
        ) : null}

        <View style={styles.noticeBanner}>
          <Text variant="caption" style={styles.noticeText}>
            ℹ️ Observación educativa del guardián. No constituye evaluación diagnóstica ni EAD-3.
          </Text>
        </View>
      </CardContent>
    </Card>
  );
};

// Register in widget registry
registerWidgetPresenter('development_observation_prompt', '1.0.0', DevelopmentPromptWidget as any);
registerWidgetPresenter('development_observation_preview', 'development.observation-preview.v1', DevelopmentPromptWidget as any);
registerWidgetPresenter('development.observation-preview.v1', 'development.observation-preview.v1', DevelopmentPromptWidget as any);

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
    marginVertical: 4,
    borderRadius: 12,
  },
  content: {
    padding: 12,
    gap: 6,
  },
  title: {
    color: '#B45309',
    fontWeight: '600',
  },
  promptText: {
    color: '#78350F',
    fontWeight: '500',
  },
  noticeBanner: {
    backgroundColor: '#FEF3C7',
    padding: 8,
    borderRadius: 6,
    marginTop: 4,
  },
  noticeText: {
    color: '#92400E',
    fontSize: 11,
  },
});

import React from 'react';
import { StyleSheet } from 'react-native';
import { Card, CardContent, Text, View } from '../../../ui';
import { registerWidgetPresenter } from './registry';

export interface EmergencyRecommendationPayload {
  message?: string;
}

export interface EmergencyRecommendationWidgetProps {
  name: string;
  version: string;
  payload: EmergencyRecommendationPayload;
}

export const EmergencyRecommendationWidget: React.FC<EmergencyRecommendationWidgetProps> = ({
  payload,
}) => {
  return (
    <Card testID="emergency-recommendation-widget" style={styles.card}>
      <CardContent style={styles.content}>
        <View style={styles.titleRow}>
          <Text variant="titleMedium" style={styles.title}>
            🚨 ALERTA: Acuda a Urgencias de Inmediato
          </Text>
        </View>

        <Text variant="bodyLarge" style={styles.messageText}>
          {payload.message ||
            'Si observa signos de alarma, diríjase inmediatamente al centro de salud o servicio de urgencias más cercano.'}
        </Text>

        <View style={styles.noticeBox}>
          <Text variant="caption" style={styles.noticeText}>
            Esta indicación es una recomendación prioritaria de atención médica. Creciendo no realiza llamadas, reservas ni tratamientos de urgencia.
          </Text>
        </View>
      </CardContent>
    </Card>
  );
};

// Register in widget registry
registerWidgetPresenter('emergency_recommendation', '1.0.0', EmergencyRecommendationWidget as any);
registerWidgetPresenter('emergency_recommendation', 'emergency.recommendation.v1', EmergencyRecommendationWidget as any);
registerWidgetPresenter('emergency.recommendation.v1', 'emergency.recommendation.v1', EmergencyRecommendationWidget as any);

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FEF2F2',
    borderColor: '#EF4444',
    borderWidth: 2,
    marginVertical: 6,
    borderRadius: 12,
  },
  content: {
    padding: 14,
    gap: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    color: '#991B1B',
    fontWeight: '700',
  },
  messageText: {
    color: '#7F1D1D',
    fontWeight: '600',
    lineHeight: 22,
  },
  noticeBox: {
    backgroundColor: '#FEE2E2',
    padding: 8,
    borderRadius: 6,
    marginTop: 4,
  },
  noticeText: {
    color: '#991B1B',
    fontSize: 11,
  },
});

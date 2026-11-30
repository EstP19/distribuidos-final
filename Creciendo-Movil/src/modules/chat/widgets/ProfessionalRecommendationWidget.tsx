import React from 'react';
import { StyleSheet } from 'react-native';
import { Card, CardContent, Text, View } from '../../../ui';
import { registerWidgetPresenter } from './registry';

export interface ProfessionalRecommendationPayload {
  reason?: string;
  recommendationText?: string;
}

export interface ProfessionalRecommendationWidgetProps {
  name: string;
  version: string;
  payload: ProfessionalRecommendationPayload;
}

export const ProfessionalRecommendationWidget: React.FC<ProfessionalRecommendationWidgetProps> = ({
  payload,
}) => {
  return (
    <Card testID="professional-recommendation-widget" style={styles.card}>
      <CardContent style={styles.content}>
        <Text variant="titleMedium" style={styles.title}>
          🩺 Recomendación de Consulta Pediatría
        </Text>

        {payload.reason ? (
          <Text variant="bodyMedium" style={styles.reasonText}>
            {`Motivo sugerido: ${payload.reason}`}
          </Text>
        ) : null}

        {payload.recommendationText ? (
          <Text variant="bodyMedium" style={styles.recommendationText}>
            {payload.recommendationText}
          </Text>
        ) : null}

        <View style={styles.disclaimerBanner}>
          <Text variant="caption" style={styles.disclaimerText}>
            ℹ️ Creciendo no reemplaza la evaluación clínica profesional. Consulte con el pediatra tratante.
          </Text>
        </View>
      </CardContent>
    </Card>
  );
};

// Register in widget registry
registerWidgetPresenter('professional_recommendation', '1.0.0', ProfessionalRecommendationWidget as any);
registerWidgetPresenter('professional_recommendation', 'professional.recommendation.v1', ProfessionalRecommendationWidget as any);
registerWidgetPresenter('professional.recommendation.v1', 'professional.recommendation.v1', ProfessionalRecommendationWidget as any);

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#F0F9FF',
    borderColor: '#0284C7',
    marginVertical: 4,
    borderRadius: 12,
  },
  content: {
    padding: 12,
    gap: 8,
  },
  title: {
    color: '#0369A1',
    fontWeight: '600',
  },
  reasonText: {
    color: '#0F172A',
    fontWeight: '500',
  },
  recommendationText: {
    color: '#334155',
  },
  disclaimerBanner: {
    backgroundColor: '#E0F2FE',
    padding: 8,
    borderRadius: 6,
    marginTop: 4,
  },
  disclaimerText: {
    color: '#0369A1',
    fontSize: 11,
  },
});

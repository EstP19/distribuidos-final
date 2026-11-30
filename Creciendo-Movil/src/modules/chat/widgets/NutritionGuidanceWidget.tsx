import React from 'react';
import { StyleSheet } from 'react-native';
import { Card, CardContent, Text, View } from '../../../ui';
import { registerWidgetPresenter } from './registry';

export interface NutritionGuidancePayload {
  stageName?: string;
  recommendedFoods?: string[];
  avoidFoods?: string[];
  allergenAlert?: string;
}

export interface NutritionGuidanceWidgetProps {
  name: string;
  version: string;
  payload: NutritionGuidancePayload;
}

export const NutritionGuidanceWidget: React.FC<NutritionGuidanceWidgetProps> = ({
  payload,
}) => {
  return (
    <Card testID="nutrition-guidance-widget" style={styles.card}>
      <CardContent style={styles.content}>
        <Text variant="titleMedium" style={styles.title}>
          {`🥗 Guía Nutricional${payload.stageName ? ` - ${payload.stageName}` : ''}`}
        </Text>

        {payload.recommendedFoods && payload.recommendedFoods.length > 0 ? (
          <View style={styles.section}>
            <Text variant="caption" style={styles.sectionTitleSuccess}>
              Alimentos sugeridos:
            </Text>
            {payload.recommendedFoods.map((food, idx) => (
              <Text key={idx} variant="bodyMedium" style={styles.foodItem}>
                • {food}
              </Text>
            ))}
          </View>
        ) : null}

        {payload.avoidFoods && payload.avoidFoods.length > 0 ? (
          <View style={styles.section}>
            <Text variant="caption" style={styles.sectionTitleAvoid}>
              🚫 Alimentos a evitar en esta etapa:
            </Text>
            {payload.avoidFoods.map((food, idx) => (
              <Text key={idx} variant="caption" style={styles.avoidItem}>
                • {food}
              </Text>
            ))}
          </View>
        ) : null}

        {payload.allergenAlert ? (
          <View style={styles.alertBanner}>
            <Text variant="caption" style={styles.alertText}>
              💡 {payload.allergenAlert}
            </Text>
          </View>
        ) : null}
      </CardContent>
    </Card>
  );
};

// Register in widget registry
registerWidgetPresenter('nutrition_guidance', '1.0.0', NutritionGuidanceWidget as any);
registerWidgetPresenter('nutrition_guidance', 'nutrition.guidance.v1', NutritionGuidanceWidget as any);
registerWidgetPresenter('nutrition.guidance.v1', 'nutrition.guidance.v1', NutritionGuidanceWidget as any);

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
    marginVertical: 4,
    borderRadius: 12,
  },
  content: {
    padding: 12,
    gap: 6,
  },
  title: {
    color: '#047857',
    fontWeight: '600',
  },
  section: {
    gap: 2,
    marginTop: 2,
  },
  sectionTitleSuccess: {
    color: '#065F46',
    fontWeight: '600',
  },
  sectionTitleAvoid: {
    color: '#991B1B',
    fontWeight: '600',
  },
  foodItem: {
    color: '#064E3B',
  },
  avoidItem: {
    color: '#7F1D1D',
  },
  alertBanner: {
    backgroundColor: '#D1FAE5',
    padding: 8,
    borderRadius: 6,
    marginTop: 4,
  },
  alertText: {
    color: '#065F46',
    fontSize: 11,
  },
});

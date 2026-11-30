import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { RecipeGuidance } from '../../modules/nutrition/nutrition-contracts';
import { Card, CardContent } from '../../ui/card';
import { Text } from '../../ui/text';

export interface RecipeDetailScreenScreenProps {
  recipe: RecipeGuidance | null;
  preparationSteps?: string[];
}

export function RecipeDetailScreenScreen({
  recipe,
  preparationSteps = [
    'Lavar adecuadamente los alimentos e higienizar utensilios.',
    'Cocinar al vapor o hervir hasta lograr una textura extremadamente suave.',
    'Servir a temperatura ambiente verificando la temperatura previa.',
  ],
}: RecipeDetailScreenScreenProps): React.JSX.Element {
  if (!recipe) {
    return (
      <View style={styles.container} testID="recipe-detail-empty">
        <Card style={styles.card}>
          <CardContent style={styles.cardContent}>
            <Text style={styles.title}>Receta no encontrada</Text>
            <Text style={styles.subtitle}>
              La receta solicitada no existe o no se encuentra disponible.
            </Text>
          </CardContent>
        </Card>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} testID="recipe-detail-screen">
      <View style={styles.header}>
        <View style={styles.badgeRow}>
          <View style={styles.ageBadge}>
            <Text style={styles.ageBadgeText}>Edad mínima: {recipe.minAgeMonths} meses</Text>
          </View>
          <View style={styles.methodBadge}>
            <Text style={styles.methodBadgeText}>
              Método: {recipe.feedingMethod === 'TRADITIONAL_PURÉE' ? 'Puré Tradicional' : recipe.feedingMethod === 'BLW' ? 'BLW' : 'Mixto'}
            </Text>
          </View>
        </View>
        <Text style={styles.title}>{recipe.title}</Text>
      </View>

      <Card style={styles.card} testID="ingredients-card">
        <CardContent style={styles.cardContent}>
          <Text style={styles.sectionHeading}>Ingredientes:</Text>
          {recipe.ingredients.map((ing, idx) => (
            <Text key={idx} style={styles.ingredientItem}>
              • {ing}
            </Text>
          ))}
        </CardContent>
      </Card>

      <Card style={styles.card} testID="texture-safety-card">
        <CardContent style={styles.cardContent}>
          <Text style={styles.sectionHeading}>Textura y Seguridad de Corte:</Text>
          <Text style={styles.bodyText}>{recipe.textureDescription}</Text>
          <View style={styles.safetyBox}>
            <Text style={styles.safetyBoxText}>
              ⚠️ Pauta de Seguridad: {recipe.chokingSafetyNotes}
            </Text>
          </View>
        </CardContent>
      </Card>

      <Card style={styles.card} testID="steps-card">
        <CardContent style={styles.cardContent}>
          <Text style={styles.sectionHeading}>Pasos de Preparación:</Text>
          {preparationSteps.map((step, idx) => (
            <Text key={idx} style={styles.stepText}>
              {idx + 1}. {step}
            </Text>
          ))}
        </CardContent>
      </Card>

      <View style={styles.versionBox}>
        <Text style={styles.versionText}>
          Paquete Nutricional Creciendo: {recipe.sourceVersion}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    padding: 16,
  },
  header: {
    marginBottom: 16,
    gap: 8,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  ageBadge: {
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  ageBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0369A1',
  },
  methodBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  methodBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 13,
    color: '#64748B',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: 16,
  },
  cardContent: {
    padding: 16,
    gap: 8,
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
  },
  ingredientItem: {
    fontSize: 13,
    color: '#334155',
    lineHeight: 18,
  },
  bodyText: {
    fontSize: 13,
    color: '#334155',
    lineHeight: 18,
  },
  safetyBox: {
    backgroundColor: '#FEF3C7',
    borderColor: '#FDE68A',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginTop: 4,
  },
  safetyBoxText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#92400E',
    lineHeight: 16,
  },
  stepText: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
  },
  versionBox: {
    padding: 12,
    alignItems: 'center',
    marginBottom: 24,
  },
  versionText: {
    fontSize: 11,
    color: '#94A3B8',
  },
});

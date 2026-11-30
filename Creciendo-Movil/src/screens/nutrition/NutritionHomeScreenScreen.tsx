import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { NutritionChildContext } from '../../modules/nutrition/nutrition-contracts';
import { evaluateFeedingStage } from '../../modules/nutrition/nutrition-context';
import { Button } from '../../ui/button';
import { Card, CardContent } from '../../ui/card';
import { Text } from '../../ui/text';

export interface NutritionHomeScreenScreenProps {
  childContext: NutritionChildContext | null;
  onNavigateStage?: () => void;
  onNavigateTraditional?: () => void;
  onNavigateBlw?: () => void;
  onNavigateRecipes?: () => void;
  onNavigateSafety?: () => void;
}

export function NutritionHomeScreenScreen({
  childContext,
  onNavigateStage,
  onNavigateTraditional,
  onNavigateBlw,
  onNavigateRecipes,
  onNavigateSafety,
}: NutritionHomeScreenScreenProps): React.JSX.Element {
  if (!childContext) {
    return (
      <View style={styles.container} testID="nutrition-home-empty">
        <Card style={styles.card}>
          <CardContent style={styles.cardContent}>
            <Text style={styles.title}>Guía de Nutrición</Text>
            <Text style={styles.subtitle}>
              No hay un niño activo seleccionado para personalizar la orientación nutricional.
            </Text>
          </CardContent>
        </Card>
      </View>
    );
  }

  const stage = evaluateFeedingStage(childContext);

  const getStageTitle = () => {
    switch (stage) {
      case 'EXCLUSIVE_BREASTFEEDING_OR_FORMULA':
        return 'Lactancia Exclusiva / Fórmula (0 - 6 meses)';
      case 'COMPLEMENTARY_FEEDING_START':
        return 'Inicio de Alimentación Complementaria (6 - 8 meses)';
      case 'TRANSITIONAL_FOODS':
        return 'Alimentos de Transición y Texturas (9 - 11 meses)';
      case 'FAMILY_DIET_INTEGRATION':
        return 'Integración a la Dieta Familiar (12+ meses)';
    }
  };

  return (
    <ScrollView style={styles.container} testID="nutrition-home-screen">
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Guía de Nutrición Infantil</Text>
        <Text style={styles.headerSubtitle}>
          Orientación educativa sobre etapas de alimentación, texturas, recetas y prevención de atragantamiento.
        </Text>
      </View>

      <Card style={styles.stageCard} testID="current-stage-card">
        <CardContent style={styles.stageContent}>
          <Text style={styles.stageLabel}>Etapa Nutricional Activa:</Text>
          <Text style={styles.stageTitle}>{getStageTitle()}</Text>
          {childContext.isPremature ? (
            <Text style={styles.prematureNote}>
              (Edad corregida calculada por backend: {childContext.correctedAgeMonths || childContext.ageMonths} meses)
            </Text>
          ) : null}
          {onNavigateStage ? (
            <Button
              testID="view-stage-btn"
              variant="outline"
              style={styles.stageBtn}
              onPress={onNavigateStage}
            >
              Ver Detalle de la Etapa
            </Button>
          ) : null}
        </CardContent>
      </Card>

      <View style={styles.sectionsGrid}>
        <Card style={styles.gridCard} testID="nav-traditional-card" onPress={onNavigateTraditional}>
          <CardContent style={styles.gridContent}>
            <View style={styles.cardIconHeader}>
              <View style={[styles.iconBox, { backgroundColor: '#E0F2FE' }]}>
                <Feather name="coffee" size={18} color="#0284C7" />
              </View>
              <Text style={styles.gridTitle}>Purés y Tradicional</Text>
            </View>
            <Text style={styles.gridDesc}>Alimentación con cuchara, textura suave e introducción progresiva.</Text>
          </CardContent>
        </Card>

        <Card style={styles.gridCard} testID="nav-blw-card" onPress={onNavigateBlw}>
          <CardContent style={styles.gridContent}>
            <View style={styles.cardIconHeader}>
              <View style={[styles.iconBox, { backgroundColor: '#DCFCE7' }]}>
                <Feather name="smile" size={18} color="#16A34A" />
              </View>
              <Text style={styles.gridTitle}>BLW / Autonomía</Text>
            </View>
            <Text style={styles.gridDesc}>Baby-Led Weaning, cortes seguros, agarre en pinza y autorregulación.</Text>
          </CardContent>
        </Card>

        <Card style={styles.gridCard} testID="nav-recipes-card" onPress={onNavigateRecipes}>
          <CardContent style={styles.gridContent}>
            <View style={styles.cardIconHeader}>
              <View style={[styles.iconBox, { backgroundColor: '#F3E8FF' }]}>
                <Feather name="book-open" size={18} color="#9333EA" />
              </View>
              <Text style={styles.gridTitle}>Recetas e Ideas</Text>
            </View>
            <Text style={styles.gridDesc}>Preparaciones por edad con filtro de alergias declaradas.</Text>
          </CardContent>
        </Card>

        <Card style={styles.gridCard} testID="nav-safety-card" onPress={onNavigateSafety}>
          <CardContent style={styles.gridContent}>
            <View style={styles.cardIconHeader}>
              <View style={[styles.iconBox, { backgroundColor: '#FEF3C7' }]}>
                <Feather name="alert-triangle" size={18} color="#D97706" />
              </View>
              <Text style={styles.gridTitle}>Texturas y Seguridad</Text>
            </View>
            <Text style={styles.gridDesc}>Prevención de atragantamiento y alimentos prohibidos antes del primer año.</Text>
          </CardContent>
        </Card>
      </View>

      <View style={styles.safetyNoticeBox}>
        <Text style={styles.safetyNoticeText}>
          Aviso Clínico e Invariante Nutricional: Esta guía es de carácter puramente educacional y de acompañamiento para el guardián. No diagnostica alergias, no prescribe dietas ni reemplaza la valoración del pediatra o nutricionista infantil.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    padding: 16,
  },
  header: {
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111827',
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#4B5563',
    marginVertical: 4,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
    borderWidth: 1,
    borderRadius: 12,
  },
  cardContent: {
    padding: 16,
    gap: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  subtitle: {
    fontSize: 13,
    color: '#6B7280',
  },
  stageCard: {
    backgroundColor: '#F0F9FF',
    borderColor: '#BAE6FD',
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: 16,
  },
  stageContent: {
    padding: 16,
    gap: 6,
  },
  stageLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: '#0369A1',
    textTransform: 'uppercase',
  },
  stageTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0284C7',
  },
  prematureNote: {
    fontSize: 11,
    color: '#0369A1',
    fontStyle: 'italic',
  },
  stageBtn: {
    marginTop: 8,
  },
  sectionsGrid: {
    gap: 12,
    marginBottom: 16,
  },
  gridCard: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
    borderWidth: 1,
    borderRadius: 10,
  },
  gridContent: {
    padding: 14,
    gap: 8,
  },
  cardIconHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
  },
  gridDesc: {
    fontSize: 12,
    color: '#4B5563',
    lineHeight: 16,
  },
  safetyNoticeBox: {
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 24,
  },
  safetyNoticeText: {
    fontSize: 11,
    color: '#1E40AF',
    lineHeight: 15,
  },
});

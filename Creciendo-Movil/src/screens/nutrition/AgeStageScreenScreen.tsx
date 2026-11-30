import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { NutritionChildContext } from '../../modules/nutrition/nutrition-contracts';
import { buildNutritionContextEvaluation } from '../../modules/nutrition/nutrition-context';
import { Card, CardContent } from '../../ui/card';
import { Text } from '../../ui/text';

export interface AgeStageScreenScreenProps {
  childContext: NutritionChildContext | null;
}

export function AgeStageScreenScreen({
  childContext,
}: AgeStageScreenScreenProps): React.JSX.Element {
  if (!childContext) {
    return (
      <View style={styles.container} testID="age-stage-empty">
        <Text>No hay contexto de niño activo disponible.</Text>
      </View>
    );
  }

  const evaluation = buildNutritionContextEvaluation(childContext);
  const { feedingStage, effectiveAgeMonths } = evaluation;

  const renderStageGuidance = () => {
    switch (feedingStage) {
      case 'EXCLUSIVE_BREASTFEEDING_OR_FORMULA':
        return (
          <Card style={styles.card} testID="guidance-exclusive">
            <CardContent style={styles.cardContent}>
              <Text style={styles.stageHeading}>Etapa: Lactancia Exclusiva o Fórmula</Text>
              <Text style={styles.paragraph}>
                Durante los primeros 6 meses de vida, la leche materna o la fórmula infantil proporciona todos los nutrientes y la hidratación que su bebé necesita.
              </Text>
              <Text style={styles.bulletTitle}>Recomendaciones Clave:</Text>
              <Text style={styles.bullet}>• Ofrecer a libre demanda según las señales de hambre del bebé.</Text>
              <Text style={styles.bullet}>• No introducir agua, jugos ni tés antes de los 6 meses salvo indicación médica.</Text>
              <Text style={styles.bullet}>• En bebés prematuros, la edad corregida es la guía de madurez digestiva.</Text>
            </CardContent>
          </Card>
        );
      case 'COMPLEMENTARY_FEEDING_START':
        return (
          <Card style={styles.card} testID="guidance-complementary-start">
            <CardContent style={styles.cardContent}>
              <Text style={styles.stageHeading}>Etapa: Inicio de Alimentación Complementaria (6-8m)</Text>
              <Text style={styles.paragraph}>
                A partir de los 6 meses (edad corregida si fue prematuro), se introducen alimentos complementarios manteniendo la leche como fuente principal.
              </Text>
              <Text style={styles.bulletTitle}>Orientación Principal:</Text>
              <Text style={styles.bullet}>• Ofrecer alimentos ricos en hierro (carnes, vegetales verdes, legumbres).</Text>
              <Text style={styles.bullet}>• Iniciar con 1 a 2 comidas al día en porciones pequeñas.</Text>
              <Text style={styles.bullet}>• Textura: purés grumosos o cortes seguros según el método elegido.</Text>
            </CardContent>
          </Card>
        );
      case 'TRANSITIONAL_FOODS':
        return (
          <Card style={styles.card} testID="guidance-transitional">
            <CardContent style={styles.cardContent}>
              <Text style={styles.stageHeading}>Etapa: Alimentos de Transición y Texturas (9-11m)</Text>
              <Text style={styles.paragraph}>
                El bebé desarrolla el agarre en pinza y mayor coordinación. Se aumenta la variedad de alimentos y se avanza a trozos suaves o alimentos picados.
              </Text>
              <Text style={styles.bulletTitle}>Recomendaciones Clave:</Text>
              <Text style={styles.bullet}>• Ofrecer 3 comidas principales más 1 snack nutritivo.</Text>
              <Text style={styles.bullet}>• Fomentar la autoalimentación y el manejo del vaso entrenador con agua.</Text>
              <Text style={styles.bullet}>• Continuar con lactancia materna o fórmula a demanda.</Text>
            </CardContent>
          </Card>
        );
      case 'FAMILY_DIET_INTEGRATION':
        return (
          <Card style={styles.card} testID="guidance-family-integration">
            <CardContent style={styles.cardContent}>
              <Text style={styles.stageHeading}>Etapa: Integración a la Dieta Familiar (12+ meses)</Text>
              <Text style={styles.paragraph}>
                A partir del año, el niño puede consumir la mayoría de los alimentos preparados para la familia, adaptando el nivel de sal, azúcar y condimentos.
              </Text>
              <Text style={styles.bulletTitle}>Orientación Principal:</Text>
              <Text style={styles.bullet}>• Establecer rutinas de comidas familiares estructuradas.</Text>
              <Text style={styles.bullet}>• Evitar bebidas azucaradas, ультраprocesados y sal en exceso.</Text>
              <Text style={styles.bullet}>• Introducción de leche entera si el pediatra lo autoriza.</Text>
            </CardContent>
          </Card>
        );
    }
  };

  return (
    <ScrollView style={styles.container} testID="age-stage-screen">
      <View style={styles.header}>
        <Text style={styles.title}>Orientación por Etapa de Edad</Text>
        <Text style={styles.subtitle}>
          Edad efectiva: {effectiveAgeMonths} meses {childContext.isPremature ? '(Corregida)' : ''}
        </Text>
      </View>

      {renderStageGuidance()}

      <Card style={styles.infoCard}>
        <CardContent style={styles.cardContent}>
          <Text style={styles.infoTitle}>Fuente y Versión del Paquete Nutricional</Text>
          <Text style={styles.infoText}>
            Jurisdicción: {childContext.countryOfCare === 'CO' ? 'Colombia (GABIN / ICBF)' : 'Estados Unidos (AAP / USDA)'}
          </Text>
          <Text style={styles.infoText}>Versión de Contenido: v2026.1-approved</Text>
        </CardContent>
      </Card>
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
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 13,
    color: '#475569',
    marginTop: 4,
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
  stageHeading: {
    fontSize: 17,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 4,
  },
  paragraph: {
    fontSize: 13,
    color: '#334155',
    lineHeight: 18,
  },
  bulletTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 8,
  },
  bullet: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
    paddingLeft: 4,
  },
  infoCard: {
    backgroundColor: '#F1F5F9',
    borderColor: '#CBD5E1',
    borderWidth: 1,
    borderRadius: 10,
    marginBottom: 24,
  },
  infoTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
  },
  infoText: {
    fontSize: 12,
    color: '#64748B',
  },
});

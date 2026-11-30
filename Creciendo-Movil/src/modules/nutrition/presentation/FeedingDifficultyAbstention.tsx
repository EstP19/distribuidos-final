import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, CardContent } from '../../../ui/card';
import { Text } from '../../../ui/text';

export type FeedingAbstentionReason =
  | 'SWALLOWING_DIFFICULTY'
  | 'WEIGHT_LOSS_CONCERN'
  | 'SEVERE_ALLERGY_REACTION'
  | 'UNSUPPORTED_CLINICAL_CONDITION';

export interface FeedingDifficultyAbstentionProps {
  reason: FeedingAbstentionReason;
  customDetails?: string;
}

export function FeedingDifficultyAbstention({
  reason,
  customDetails,
}: FeedingDifficultyAbstentionProps): React.JSX.Element {
  const getContent = () => {
    switch (reason) {
      case 'SWALLOWING_DIFFICULTY':
        return {
          title: 'Abstención Nutricional — Dificultad de Deglución o Atoro',
          description:
            customDetails ||
            'Ante dificultad persistente para tragar, atoros frecuentes con líquidos/sólidos o rechazo doloroso del alimento, Creciendo se abstiene de dar guías de alimentación.',
          action: 'Consulte presencialmente a su pediatra o a un fonoaudiólogo/terapeuta de alimentación infantil.',
        };
      case 'WEIGHT_LOSS_CONCERN':
        return {
          title: 'Abstención Nutricional — Inquietud sobre Peso / Crecimiento',
          description:
            customDetails ||
            'La pérdida involuntaria de peso o el estancamiento en la curva de crecimiento requiere una evaluación clínica pediátrica completa.',
          action: 'Programe una cita médica presencial de valoración nutricia y médica.',
        };
      case 'SEVERE_ALLERGY_REACTION':
        return {
          title: 'Abstención Nutricional — Reacción Alérgica Sospechosa',
          description:
            customDetails ||
            'Ante erupciones cutáneas agudas, vómitos repetidos, diarrea con sangre o sospecha de anafilaxia tras ingerir un alimento, suspenda el alimento de inmediato.',
          action: 'Si presenta dificultad para respirar o inflamación de labios/lengua, acuda de inmediato a Urgencias (123 / 911). De lo contrario, consulte a su pediatra.',
        };
      case 'UNSUPPORTED_CLINICAL_CONDITION':
        return {
          title: 'Abstención Nutricional — Condición Médica Especial',
          description:
            customDetails ||
            'Condiciones médicas especiales (reflujo severo, alergias múltiples declaradas, cardiopatías, parálisis cerebral) requieren un plan nutricional personalizado prescrito por especialistas.',
          action: 'Siga únicamente las indicaciones del pediatra o nutricionista clínico tratante.',
        };
    }
  };

  const content = getContent();

  return (
    <Card style={styles.card} testID="feeding-difficulty-abstention">
      <CardContent style={styles.cardContent}>
        <Text style={styles.title}>{content.title}</Text>
        <Text style={styles.description}>{content.description}</Text>

        <View style={styles.actionBox}>
          <Text style={styles.actionText}>{content.action}</Text>
        </View>

        <Text style={styles.invariableNotice}>
          Invariante Nutricional de Seguridad: Creciendo jamas emite dietas clínicas, diagnósticos de alergia o tratamientos para trastornos alimentarios.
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

import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { DevelopmentDomain } from '../../modules/development/development-contracts';
import { Button } from '../../ui/button';
import { Card, CardContent } from '../../ui/card';
import { Text } from '../../ui/text';

export interface DomainOption {
  domain: DevelopmentDomain;
  title: string;
  description: string;
}

const DOMAIN_OPTIONS: DomainOption[] = [
  {
    domain: 'GROSS_MOTOR',
    title: 'Motor Grueso',
    description: 'Movimientos corporales amplios: sostener la cabeza, girarse, sentarse, gatear y caminar.',
  },
  {
    domain: 'FINE_MOTOR',
    title: 'Motor Fino',
    description: 'Coordinación ojo-mano, agarre de objetos, pinza digital y manejo de artefactos.',
  },
  {
    domain: 'LANGUAGE_COMMUNICATION',
    title: 'Lenguaje y Comunicación',
    description: 'Balbuceos, gestos, comprensión de palabras, primeras frases y comunicación social.',
  },
  {
    domain: 'SOCIO_EMOTIONAL',
    title: 'Socioemocional',
    description: 'Interacción con cuidadores, contacto visual, sonrisa social y autorregulación.',
  },
  {
    domain: 'COGNITIVE',
    title: 'Cognitivo',
    description: 'Curiosidad, permanencia del objeto, resolución de problemas sencillos y exploración.',
  },
];

export interface DomainScreenScreenProps {
  initialDomain?: DevelopmentDomain;
  onSelectDomain: (domain: DevelopmentDomain) => void;
  onBack?: () => void;
}

export function DomainScreenScreen({
  initialDomain,
  onSelectDomain,
  onBack,
}: DomainScreenScreenProps): React.JSX.Element {
  const [selected, setSelected] = useState<DevelopmentDomain | undefined>(initialDomain);

  return (
    <ScrollView style={styles.container} testID="domain-screen">
      <Card style={styles.card}>
        <CardContent style={styles.cardContent}>
          <Text style={styles.title}>Seleccione el Área de Desarrollo</Text>
          <Text style={styles.subtitle}>
            Elija la categoría que mejor describa la observación que desea registrar.
          </Text>

          <View style={styles.optionsList}>
            {DOMAIN_OPTIONS.map((opt) => {
              const isSelected = selected === opt.domain;
              return (
                <Card
                  key={opt.domain}
                  testID={`domain-option-${opt.domain}`}
                  style={[styles.optionCard, isSelected && styles.optionCardSelected]}
                  onPress={() => setSelected(opt.domain)}
                >
                  <CardContent style={styles.optionContent}>
                    <Text style={[styles.optionTitle, isSelected && styles.optionTitleSelected]}>
                      {opt.title}
                    </Text>
                    <Text style={styles.optionDescription}>{opt.description}</Text>
                  </CardContent>
                </Card>
              );
            })}
          </View>

          <View style={styles.actionRow}>
            {onBack ? (
              <Button testID="back-btn" variant="outline" onPress={onBack}>
                Atrás
              </Button>
            ) : null}
            <Button
              testID="continue-domain-btn"
              disabled={!selected}
              onPress={() => selected && onSelectDomain(selected)}
            >
              Continuar
            </Button>
          </View>
        </CardContent>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    padding: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
    borderWidth: 1,
    borderRadius: 12,
  },
  cardContent: {
    padding: 16,
    gap: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
  },
  subtitle: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
  },
  optionsList: {
    gap: 12,
  },
  optionCard: {
    backgroundColor: '#F9FAFB',
    borderColor: '#E5E7EB',
    borderWidth: 1,
    borderRadius: 10,
  },
  optionCardSelected: {
    borderColor: '#0284C7',
    backgroundColor: '#F0F9FF',
  },
  optionContent: {
    padding: 14,
    gap: 4,
  },
  optionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1F2937',
  },
  optionTitleSelected: {
    color: '#0369A1',
  },
  optionDescription: {
    fontSize: 12,
    color: '#4B5563',
    lineHeight: 16,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 8,
  },
});

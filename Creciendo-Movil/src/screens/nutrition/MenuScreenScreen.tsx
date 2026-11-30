import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { EducationalMenuIdea } from '../../modules/nutrition/nutrition-contracts';
import { Card, CardContent } from '../../ui/card';
import { Text } from '../../ui/text';

export interface MenuScreenScreenProps {
  menus: EducationalMenuIdea[];
}

export function MenuScreenScreen({
  menus,
}: MenuScreenScreenProps): React.JSX.Element {
  if (menus.length === 0) {
    return (
      <View style={styles.container} testID="menu-screen-empty">
        <Card style={styles.card}>
          <CardContent style={styles.cardContent}>
            <Text style={styles.title}>Ideas de Menú Educativo</Text>
            <Text style={styles.subtitle}>
              No hay modelos de menú cargados para la etapa actual.
            </Text>
          </CardContent>
        </Card>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} testID="menu-screen">
      <View style={styles.header}>
        <Text style={styles.title}>Ideas de Menús Educativos</Text>
        <Text style={styles.subtitle}>
          Ejemplos ilustrativos de combinaciones equilibradas para inspiración del guardián. Sin metas calóricas ni dietas rígidas.
        </Text>
      </View>

      {menus.map((menu) => (
        <Card key={menu.id} style={styles.card} testID={`menu-item-${menu.id}`}>
          <CardContent style={styles.cardContent}>
            <View style={styles.badgeRow}>
              <View style={styles.mealBadge}>
                <Text style={styles.mealBadgeText}>
                  {menu.mealType === 'BREAKFAST'
                    ? 'Desayuno'
                    : menu.mealType === 'LUNCH'
                    ? 'Almuerzo'
                    : menu.mealType === 'SNACK'
                    ? 'Merienda / Snack'
                    : 'Cena'}
                </Text>
              </View>
              <View style={styles.ageBadge}>
                <Text style={styles.ageBadgeText}>
                  {menu.minAgeMonths} - {menu.maxAgeMonths} meses
                </Text>
              </View>
            </View>

            <Text style={styles.menuTitle}>{menu.title}</Text>

            <Text style={styles.sampleHeader}>Ejemplo de Plato Balanced:</Text>
            {menu.sampleItems.map((item, idx) => (
              <Text key={idx} style={styles.sampleItem}>
                • {item}
              </Text>
            ))}
          </CardContent>
        </Card>
      ))}

      <View style={styles.noticeBox}>
        <Text style={styles.noticeText}>
          Aviso Importante: Estas combinaciones son sugerencias de variedad y grupo de alimentos. Adapte la consistencia y porción a la autorregulación y señales de su bebé.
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
    gap: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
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
    gap: 6,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  mealBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  mealBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#92400E',
  },
  ageBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  ageBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  sampleHeader: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
    marginTop: 4,
  },
  sampleItem: {
    fontSize: 13,
    color: '#475569',
    lineHeight: 18,
  },
  noticeBox: {
    backgroundColor: '#F1F5F9',
    borderColor: '#CBD5E1',
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 24,
  },
  noticeText: {
    fontSize: 11,
    color: '#475569',
    lineHeight: 15,
  },
});

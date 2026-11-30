import React, { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { FeedingMethod, RecipeGuidance } from '../../modules/nutrition/nutrition-contracts';
import { Button } from '../../ui/button';
import { Card, CardContent } from '../../ui/card';
import { Text } from '../../ui/text';

export interface RecipeListScreenScreenProps {
  recipes: RecipeGuidance[];
  declaredAllergies?: string[];
  onSelectRecipe?: (recipeId: string) => void;
}

type FilterMethod = 'ALL' | FeedingMethod;

export function RecipeListScreenScreen({
  recipes,
  declaredAllergies = [],
  onSelectRecipe,
}: RecipeListScreenScreenProps): React.JSX.Element {
  const [filterMethod, setFilterMethod] = useState<FilterMethod>('ALL');

  const filteredRecipes = recipes.filter((r) => {
    if (filterMethod !== 'ALL' && r.feedingMethod !== filterMethod) return false;
    return true;
  });

  return (
    <View style={styles.container} testID="recipe-list-screen">
      <FlatList
        data={filteredRecipes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.headerContainer}>
            <Text style={styles.title} testID="recipe-list-title">
              Recetas e Ideas Nutricionales
            </Text>
            <Text style={styles.subtitle}>
              Preparaciones guiadas según la etapa de alimentación y método de preferencia.
            </Text>

            {declaredAllergies.length > 0 ? (
              <View style={styles.allergyBanner} testID="allergy-filter-banner">
                <Feather name="shield" size={14} color="#0284C7" style={{ marginRight: 6 }} />
                <Text style={styles.allergyText}>
                  Filtro de alergias activado: {declaredAllergies.join(', ')}
                </Text>
              </View>
            ) : null}

            <View style={styles.filterBar} testID="method-filter-bar">
              <Button
                testID="filter-all-btn"
                variant={filterMethod === 'ALL' ? 'default' : 'outline'}
                size="sm"
                onPress={() => setFilterMethod('ALL')}
              >
                Todas
              </Button>
              <Button
                testID="filter-puree-btn"
                variant={filterMethod === 'TRADITIONAL_PURÉE' ? 'default' : 'outline'}
                size="sm"
                onPress={() => setFilterMethod('TRADITIONAL_PURÉE')}
              >
                Purés
              </Button>
              <Button
                testID="filter-blw-btn"
                variant={filterMethod === 'BLW' ? 'default' : 'outline'}
                size="sm"
                onPress={() => setFilterMethod('BLW')}
              >
                BLW
              </Button>
              <Button
                testID="filter-mixed-btn"
                variant={filterMethod === 'MIXED' ? 'default' : 'outline'}
                size="sm"
                onPress={() => setFilterMethod('MIXED')}
              >
                Mixto
              </Button>
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <Card
            style={styles.recipeCard}
            testID={`recipe-item-${item.id}`}
            onPress={() => onSelectRecipe?.(item.id)}
          >
            <CardContent style={styles.recipeContent}>
              <View style={styles.badgeRow}>
                <View style={styles.ageBadge}>
                  <Text style={styles.ageBadgeText}>{item.minAgeMonths}+ meses</Text>
                </View>
                <View style={styles.methodBadge}>
                  <Text style={styles.methodBadgeText}>
                    {item.feedingMethod === 'TRADITIONAL_PURÉE'
                      ? 'Puré'
                      : item.feedingMethod === 'BLW'
                      ? 'BLW'
                      : 'Mixto'}
                  </Text>
                </View>
              </View>

              <Text style={styles.recipeTitle}>{item.title}</Text>
              <Text style={styles.recipeTexture}>{item.textureDescription}</Text>

              {item.allergenWarning ? (
                <Text style={styles.allergenWarningText}>
                  ⚠️ Alérgeno: {item.allergenWarning}
                </Text>
              ) : null}
            </CardContent>
          </Card>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer} testID="recipe-list-empty">
            <Text style={styles.emptyText}>
              No hay recetas disponibles para los filtros seleccionados.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  listContent: {
    padding: 16,
    gap: 12,
  },
  headerContainer: {
    gap: 10,
    marginBottom: 8,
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
  allergyBanner: {
    backgroundColor: '#FEF3C7',
    borderColor: '#FDE68A',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
  },
  allergyText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#92400E',
  },
  filterBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginVertical: 4,
  },
  recipeCard: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
    borderWidth: 1,
    borderRadius: 12,
  },
  recipeContent: {
    padding: 16,
    gap: 6,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  ageBadge: {
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  ageBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#0369A1',
  },
  methodBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  methodBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#475569',
  },
  recipeTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  recipeTexture: {
    fontSize: 13,
    color: '#475569',
  },
  allergenWarningText: {
    fontSize: 11,
    color: '#D97706',
    fontWeight: '600',
  },
  emptyContainer: {
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 13,
    color: '#64748B',
  },
});

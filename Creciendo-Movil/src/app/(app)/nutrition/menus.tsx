import React from 'react';
import { EducationalMenuIdea } from '../../../modules/nutrition/nutrition-contracts';
import { MenuScreenScreen } from '../../../screens/nutrition/MenuScreenScreen';

const sampleMenus: EducationalMenuIdea[] = [
  {
    id: 'menu_1',
    title: 'Desayuno Nutritivo con Hierro (6-8m)',
    minAgeMonths: 6,
    maxAgeMonths: 8,
    mealType: 'BREAKFAST',
    sampleItems: [
      'Cereal infantil de avena fortificado con hierro',
      'Puré de papaya o banano maduro',
      'Leche materna o fórmula a demanda',
    ],
    sourceVersion: 'v1.0.0-co',
  },
  {
    id: 'menu_2',
    title: 'Almuerzo Completo Tradicional (9-11m)',
    minAgeMonths: 9,
    maxAgeMonths: 11,
    mealType: 'LUNCH',
    sampleItems: [
      'Carne molida o pollo suave desmenuzado',
      'Puré grumoso de zanahoria y papa',
      'Lentejas bien cocidas aplastadas',
    ],
    sourceVersion: 'v1.0.0-co',
  },
];

export default function EducationalMenusRoute(): React.JSX.Element {
  return <MenuScreenScreen menus={sampleMenus} />;
}

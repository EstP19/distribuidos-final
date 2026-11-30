import { useColorScheme } from '../hooks/useColorScheme';

export interface SemanticColors {
  background: string;
  surface: string;
  surfaceSubtle: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  actionPrimary: string;
  actionPrimaryText: string;
  actionSecondary: string;
  actionSecondaryText: string;
  highlight: string;
  glassBorder: string;
  info: string;
  infoBackground: string;
  attention: string;
  attentionBackground: string;
  error: string;
  errorBackground: string;
  emergency: string;
  emergencyBackground: string;
  border: string;
  cardBorder: string;
  cardBackground: string;
  inputBackground: string;
  brandWeight: string;
  brandHeight: string;
  brandHead: string;
  brandVaccine: string;
  brandMedication: string;
  brandNutrition: string;
  brand900: string;
  brand800: string;
  brand700: string;
  brand500: string;
  brand400: string;
}

export const BRAND_COLORS = {
  brand900: '#1F3E3F', // Titulares, fondo de código
  brand800: '#2E5657', // Encabezados de sección
  brand700: '#3F7172', // Color primario · botones · wordmark
  brand500: '#69A6AF', // Iconos, etiquetas de apoyo
  brand400: '#8FC7CB', // Figuras del isotipo, ilustración
} as const;

export const LIGHT_THEME: SemanticColors = {
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceSubtle: '#F0F7F7',
  textPrimary: '#1F3E3F', // --brand-900
  textSecondary: '#2E5657', // --brand-800
  textMuted: '#64748B',
  actionPrimary: '#3F7172', // --brand-700
  actionPrimaryText: '#FFFFFF',
  actionSecondary: '#EBF4F5',
  actionSecondaryText: '#2E5657', // --brand-800
  highlight: '#8FC7CB', // --brand-400
  glassBorder: 'rgba(31, 62, 63, 0.08)',
  info: '#69A6AF', // --brand-500
  infoBackground: '#EBF4F5',
  attention: '#D97706',
  attentionBackground: '#FEF3C7',
  error: '#DC2626',
  errorBackground: '#FEE2E2',
  emergency: '#991B1B',
  emergencyBackground: '#FEE2E2',
  border: '#E2E8F0',
  cardBorder: '#E2E8F0',
  cardBackground: '#FFFFFF',
  inputBackground: '#F8FAFC',
  brandWeight: '#3F7172', // --brand-700
  brandHeight: '#059669',
  brandHead: '#7C3AED',
  brandVaccine: '#D97706',
  brandMedication: '#3F7172',
  brandNutrition: '#10B981',
  brand900: '#1F3E3F',
  brand800: '#2E5657',
  brand700: '#3F7172',
  brand500: '#69A6AF',
  brand400: '#8FC7CB',
};

export const DARK_THEME: SemanticColors = {
  background: '#122324', // Fondo profundo basado en paleta brand
  surface: '#1F3E3F', // --brand-900
  surfaceSubtle: '#2E5657', // --brand-800
  textPrimary: '#F8FAFC',
  textSecondary: '#8FC7CB', // --brand-400
  textMuted: '#69A6AF', // --brand-500
  actionPrimary: '#69A6AF', // --brand-500
  actionPrimaryText: '#1F3E3F',
  actionSecondary: '#2E5657', // --brand-800
  actionSecondaryText: '#8FC7CB', // --brand-400
  highlight: '#8FC7CB', // --brand-400
  glassBorder: '#2E5657',
  info: '#69A6AF', // --brand-500
  infoBackground: '#1F3E3F',
  attention: '#FBBF24',
  attentionBackground: '#451A03',
  error: '#F87171',
  errorBackground: '#450A0A',
  emergency: '#EF4444',
  emergencyBackground: '#450A0A',
  border: '#2E5657',
  cardBorder: '#2E5657',
  cardBackground: '#1F3E3F',
  inputBackground: '#2E5657',
  brandWeight: '#69A6AF',
  brandHeight: '#34D399',
  brandHead: '#A78BFA',
  brandVaccine: '#FBBF24',
  brandMedication: '#8FC7CB',
  brandNutrition: '#4ADE80',
  brand900: '#1F3E3F',
  brand800: '#2E5657',
  brand700: '#3F7172',
  brand500: '#69A6AF',
  brand400: '#8FC7CB',
};

export { SPACING } from './spacing';

export function useCreciendoTheme(): SemanticColors {
  try {
    const scheme = useColorScheme();
    return scheme === 'dark' ? DARK_THEME : LIGHT_THEME;
  } catch {
    return LIGHT_THEME;
  }
}


import { TextStyle } from 'react-native';

export type TypographyRole = 'titleLarge' | 'titleMedium' | 'bodyLarge' | 'bodyMedium' | 'caption' | 'button';

export interface TypographyToken {
  fontSize: number;
  lineHeight: number;
  fontWeight: TextStyle['fontWeight'];
}

export const TYPOGRAPHY: Record<TypographyRole, TypographyToken> = {
  titleLarge: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
  },
  titleMedium: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '600',
  },
  bodyLarge: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '400',
  },
  bodyMedium: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
  },
  caption: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
  },
  button: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
  },
};

export function getTypographyStyle(role: TypographyRole): TextStyle {
  const token = TYPOGRAPHY[role];
  return {
    fontSize: token.fontSize,
    lineHeight: token.lineHeight,
    fontWeight: token.fontWeight,
  };
}

export const TypographyAndFonts = {
  tokens: TYPOGRAPHY,
  getStyle: getTypographyStyle,
};

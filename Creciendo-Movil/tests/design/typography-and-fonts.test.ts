import { getTypographyStyle, TYPOGRAPHY, TypographyAndFonts } from '../../src/ui/typography';

describe('Typography & Font Assets Contract', () => {
  test('exports valid typography tokens for all roles', () => {
    const roles = ['titleLarge', 'titleMedium', 'bodyLarge', 'bodyMedium', 'caption', 'button'] as const;
    roles.forEach((role) => {
      const token = TYPOGRAPHY[role];
      expect(token).toBeDefined();
      expect(token.fontSize).toBeGreaterThan(0);
      expect(token.lineHeight).toBeGreaterThan(token.fontSize);
      expect(token.fontWeight).toBeDefined();
    });
  });

  test('getTypographyStyle returns correct TextStyle object', () => {
    const style = getTypographyStyle('titleLarge');
    expect(style.fontSize).toBe(28);
    expect(style.lineHeight).toBe(34);
    expect(style.fontWeight).toBe('700');
  });

  test('TypographyAndFonts export object is valid', () => {
    expect(TypographyAndFonts.tokens).toBeDefined();
    expect(TypographyAndFonts.getStyle('bodyLarge').fontSize).toBe(16);
  });
});

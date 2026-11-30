import { DARK_THEME, LIGHT_THEME, SPACING, useCreciendoTheme } from '../../src/ui/semantic-theme';

describe('Semantic Theme Contract', () => {
  test('defines required semantic color tokens for light and dark themes', () => {
    expect(LIGHT_THEME.background).toBeDefined();
    expect(LIGHT_THEME.actionPrimary).toBeDefined();
    expect(LIGHT_THEME.emergency).toBeDefined();

    expect(DARK_THEME.background).toBeDefined();
    expect(DARK_THEME.actionPrimary).toBeDefined();
    expect(DARK_THEME.emergency).toBeDefined();
  });

  test('provides strict spacing scale tokens', () => {
    expect(SPACING.xs).toBe(4);
    expect(SPACING.sm).toBe(8);
    expect(SPACING.md).toBe(12);
    expect(SPACING.lg).toBe(16);
    expect(SPACING.xl).toBe(24);
    expect(SPACING.xxl).toBe(32);
    expect(SPACING.xxxl).toBe(48);
  });

  test('useCreciendoTheme defaults to light theme when scheme is light or null', () => {
    const theme = useCreciendoTheme();
    expect(theme.background).toBe(LIGHT_THEME.background);
  });
});

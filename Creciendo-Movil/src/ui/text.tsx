import React, { forwardRef, memo } from 'react';
import { Text as RNText, type TextProps as RNTextProps, TextStyle, type TextInstance } from 'react-native';
import { useCreciendoTheme } from './semantic-theme';
import { getTypographyStyle, type TypographyRole } from './typography';

export type TextColorRole = 'primary' | 'secondary' | 'muted' | 'action' | 'emergency' | 'error' | 'info' | 'attention';

export interface TextProps extends RNTextProps {
  variant?: TypographyRole;
  colorRole?: TextColorRole;
}

export const Text = memo(
  forwardRef<TextInstance, TextProps>(({ variant = 'bodyLarge', colorRole = 'primary', style, children, ...otherProps }, ref) => {
    const theme = useCreciendoTheme();
    const typographyStyle = getTypographyStyle(variant);

    let color = theme.textPrimary;
    if (colorRole === 'secondary') color = theme.textSecondary;
    else if (colorRole === 'muted') color = theme.textMuted;
    else if (colorRole === 'action') color = theme.actionPrimary;
    else if (colorRole === 'emergency') color = theme.emergency;
    else if (colorRole === 'error') color = theme.error;
    else if (colorRole === 'info') color = theme.info;
    else if (colorRole === 'attention') color = theme.attention;

    const combinedStyle: TextStyle[] = [typographyStyle, { color }, style as TextStyle];

    return (
      <RNText ref={ref} style={combinedStyle} {...otherProps}>
        {children}
      </RNText>
    );
  })
);

Text.displayName = 'CreciendoText';

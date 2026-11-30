import React, { ComponentType, memo } from 'react';
import { ViewStyle } from 'react-native';
import { useCreciendoTheme } from './semantic-theme';

export interface IconProps {
  name: ComponentType<{ size?: number; color?: string; strokeWidth?: number; style?: ViewStyle }>;
  size?: number;
  color?: string;
  strokeWidth?: number;
  accessibilityLabel?: string;
  style?: ViewStyle;
}

export const Icon = memo<IconProps>(({ name: IconComponent, size = 24, color, strokeWidth = 2, accessibilityLabel, style }) => {
  const theme = useCreciendoTheme();
  const iconColor = color || theme.textPrimary;

  if (!IconComponent) return null;

  return (
    <IconComponent
      size={size}
      color={iconColor}
      strokeWidth={strokeWidth}
      style={style}
      aria-label={accessibilityLabel}
    />
  );
});

Icon.displayName = 'CreciendoIcon';

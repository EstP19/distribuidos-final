import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useCreciendoTheme } from './semantic-theme';
import { Text } from './text';

export interface BadgeProps {
  label: string;
  variant?: 'primary' | 'success' | 'warning' | 'danger' | 'neutral' | 'ice' | 'highlight';
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  variant = 'primary',
  size = 'md',
}) => {
  const theme = useCreciendoTheme();

  const getColors = () => {
    switch (variant) {
      case 'ice':
        return { bg: 'rgba(125, 211, 252, 0.15)', text: theme.actionPrimary, border: 'rgba(125, 211, 252, 0.35)' };
      case 'highlight':
        return { bg: 'rgba(186, 230, 253, 0.18)', text: theme.highlight || '#BAE6FD', border: 'rgba(186, 230, 253, 0.4)' };
      case 'success':
        return { bg: 'rgba(34, 197, 94, 0.12)', text: '#22c55e', border: 'rgba(34, 197, 94, 0.25)' };
      case 'warning':
        return { bg: theme.attentionBackground, text: theme.attention, border: 'rgba(217, 119, 6, 0.25)' };
      case 'danger':
        return { bg: theme.errorBackground, text: theme.error, border: 'rgba(220, 38, 38, 0.25)' };
      case 'neutral':
        return { bg: theme.surfaceSubtle, text: theme.textMuted, border: theme.glassBorder || theme.border };
      default:
        return { bg: theme.actionSecondary, text: theme.actionPrimary, border: theme.glassBorder || theme.border };
    }
  };

  const current = getColors();

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: current.bg,
          borderColor: current.border,
          borderWidth: 1,
          paddingVertical: size === 'sm' ? 2 : 5,
          paddingHorizontal: size === 'sm' ? 8 : 12,
        },
      ]}
    >
      <Text
        variant="caption"
        style={{
          color: current.text,
          fontSize: size === 'sm' ? 11 : 12,
          fontWeight: '600',
          letterSpacing: 0.2,
        }}
      >
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    borderRadius: 9999,
    alignSelf: 'flex-start',
  },
});

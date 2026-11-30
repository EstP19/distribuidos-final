import React, { forwardRef, memo } from 'react';
import {
  ActivityIndicator,
  Pressable,
  type PressableProps,
  StyleProp,
  StyleSheet,
  View as RNView,
  ViewStyle,
} from 'react-native';
import { useCreciendoTheme } from './semantic-theme';
import { Text } from './text';

export type ButtonVariant = 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'success' | 'link';
export type ButtonSize = 'default' | 'sm' | 'lg' | 'icon';

export interface ButtonProps extends Omit<PressableProps, 'children'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  children?: React.ReactNode;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export const Button = memo(
  forwardRef<RNView, ButtonProps>(
    (
      {
        variant = 'default',
        size = 'default',
        loading = false,
        disabled = false,
        fullWidth = false,
        children,
        accessibilityLabel,
        style,
        onPress,
        ...otherProps
      },
      ref
    ) => {
      const theme = useCreciendoTheme();
      const isDisabled = disabled || loading;

      let backgroundColor = theme.actionPrimary;
      let textColor = theme.actionPrimaryText;
      let borderColor = 'transparent';

      if (variant === 'secondary') {
        backgroundColor = theme.actionSecondary;
        textColor = theme.actionSecondaryText;
      } else if (variant === 'outline') {
        backgroundColor = 'transparent';
        textColor = theme.actionPrimary;
        borderColor = theme.glassBorder || theme.border;
      } else if (variant === 'ghost' || variant === 'link') {
        backgroundColor = 'transparent';
        textColor = theme.actionPrimary;
      } else if (variant === 'destructive') {
        backgroundColor = theme.error;
        textColor = '#FFFFFF';
      } else if (variant === 'success') {
        backgroundColor = theme.info;
        textColor = '#FFFFFF';
      }

      if (isDisabled) {
        backgroundColor = theme.surfaceSubtle;
        textColor = theme.textMuted;
        borderColor = 'transparent';
      }

      let minHeight = 46;
      let paddingHorizontal = 18;
      let paddingVertical = 12;
      let borderRadius = 14;

      if (size === 'sm') {
        minHeight = 36;
        paddingHorizontal = 12;
        paddingVertical = 6;
        borderRadius = 10;
      } else if (size === 'lg') {
        minHeight = 52;
        paddingHorizontal = 24;
        paddingVertical = 14;
        borderRadius = 16;
      } else if (size === 'icon') {
        minHeight = 44;
        paddingHorizontal = 10;
        paddingVertical = 10;
        borderRadius = 12;
      }

      const buttonStyle: ViewStyle = {
        minHeight,
        minWidth: size === 'icon' ? minHeight : 44,
        paddingHorizontal,
        paddingVertical,
        borderRadius,
        backgroundColor,
        borderColor,
        borderWidth: variant === 'outline' ? 1 : 0,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        opacity: isDisabled ? 0.6 : 1,
        alignSelf: fullWidth ? 'stretch' : 'flex-start',
      };

      return (
        <Pressable
          ref={ref as any}
          disabled={isDisabled}
          onPress={onPress}
          accessibilityRole="button"
          accessibilityState={{ disabled: isDisabled, busy: loading }}
          accessibilityLabel={accessibilityLabel}
          style={({ pressed }) => [buttonStyle, pressed && !isDisabled && styles.pressed, style]}
          {...otherProps}
        >
          {loading ? (
            <ActivityIndicator size="small" color={textColor} />
          ) : typeof children === 'string' ? (
            <Text
              variant={size === 'sm' ? 'caption' : 'button'}
              style={{
                color: textColor,
                fontWeight: '600',
                textDecorationLine: variant === 'link' ? 'underline' : 'none',
              }}
            >
              {children}
            </Text>
          ) : (
            children
          )}
        </Pressable>
      );
    }
  )
);

Button.displayName = 'CreciendoButton';

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.98 }],
  },
});

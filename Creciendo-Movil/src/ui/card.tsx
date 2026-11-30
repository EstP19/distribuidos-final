import React, { forwardRef, memo } from 'react';
import { Pressable, StyleSheet, StyleProp, TextStyle, View as RNView, type ViewProps as RNViewProps, ViewStyle, type ViewInstance } from 'react-native';
import { useCreciendoTheme } from './semantic-theme';
import { Text } from './text';
import { createGlassShadow } from './shadows';

export interface CardProps extends RNViewProps {
  onPress?: () => void;
  selected?: boolean;
}

export const Card = memo(
  forwardRef<ViewInstance, CardProps>(({ onPress, selected = false, style, children, ...otherProps }, ref) => {
    const theme = useCreciendoTheme();

    const cardStyle: ViewStyle = {
      backgroundColor: theme.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: selected ? theme.actionPrimary : (theme.glassBorder || theme.border),
      padding: 18,
      marginVertical: 6,
      alignSelf: 'stretch',
      ...createGlassShadow(2, 10, 0.04),
    };

    if (onPress) {
      return (
        <Pressable
          ref={ref as any}
          onPress={onPress}
          accessibilityRole="button"
          accessibilityState={{ selected }}
          style={({ pressed }) => [cardStyle, pressed && styles.pressed, style]}
          {...otherProps}
        >
          {children}
        </Pressable>
      );
    }

    return (
      <RNView ref={ref} style={[cardStyle, style]} {...otherProps}>
        {children}
      </RNView>
    );
  })
);

Card.displayName = 'CreciendoCard';

export const CardHeader = memo<RNViewProps>(({ style, children, ...props }) => (
  <RNView style={[styles.header, style]} {...props}>
    {children}
  </RNView>
));
CardHeader.displayName = 'CreciendoCardHeader';

export const CardTitle = memo<{ children: React.ReactNode; style?: StyleProp<TextStyle> }>(({ children, style }) => (
  <Text variant="titleMedium" style={style}>
    {children}
  </Text>
));
CardTitle.displayName = 'CreciendoCardTitle';

export const CardDescription = memo<{ children: React.ReactNode; style?: TextStyle }>(({ children, style }) => (
  <Text variant="bodyMedium" colorRole="muted" style={style}>
    {children}
  </Text>
));
CardDescription.displayName = 'CreciendoCardDescription';

export const CardContent = memo<RNViewProps>(({ style, children, ...props }) => (
  <RNView style={[styles.content, style]} {...props}>
    {children}
  </RNView>
));
CardContent.displayName = 'CreciendoCardContent';

export const CardFooter = memo<RNViewProps>(({ style, children, ...props }) => (
  <RNView style={[styles.footer, style]} {...props}>
    {children}
  </RNView>
));
CardFooter.displayName = 'CreciendoCardFooter';

const styles = StyleSheet.create({
  header: {
    marginBottom: 8,
  },
  content: {
    marginVertical: 4,
  },
  footer: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  pressed: {
    opacity: 0.95,
    transform: [{ scale: 0.99 }],
  },
});

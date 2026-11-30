import React, { forwardRef, memo } from 'react';
import { View as RNView, type ViewProps as RNViewProps, ViewStyle, type ViewInstance } from 'react-native';
import { useCreciendoTheme } from './semantic-theme';

export type ViewVariant = 'transparent' | 'surface' | 'surfaceSubtle' | 'background';

export interface ViewProps extends RNViewProps {
  variant?: ViewVariant;
}

export const View = memo(
  forwardRef<ViewInstance, ViewProps>(({ variant = 'transparent', style, children, ...otherProps }, ref) => {
    const theme = useCreciendoTheme();

    let backgroundColor = 'transparent';
    if (variant === 'surface') backgroundColor = theme.surface;
    else if (variant === 'surfaceSubtle') backgroundColor = theme.surfaceSubtle;
    else if (variant === 'background') backgroundColor = theme.background;

    const combinedStyle: ViewStyle[] = [{ backgroundColor }, style as ViewStyle];

    return (
      <RNView ref={ref} style={combinedStyle} {...otherProps}>
        {children}
      </RNView>
    );
  })
);

View.displayName = 'CreciendoView';

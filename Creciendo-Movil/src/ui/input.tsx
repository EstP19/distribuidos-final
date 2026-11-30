import React, { forwardRef, memo, useState } from 'react';
import {
  TextInput as RNTextInput,
  type TextInputInstance,
  type TextInputProps as RNTextInputProps,
  StyleSheet,
  View as RNView,
  ViewStyle,
} from 'react-native';
import { useCreciendoTheme } from './semantic-theme';
import { Text } from './text';

export interface InputProps extends RNTextInputProps {
  label?: string;
  hint?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightComponent?: React.ReactNode;
  containerStyle?: ViewStyle;
}

export const Input = memo(
  forwardRef<TextInputInstance, InputProps>(
    (
      {
        label,
        hint,
        error,
        leftIcon,
        rightComponent,
        containerStyle,
        style,
        onFocus,
        onBlur,
        editable = true,
        ...otherProps
      },
      ref
    ) => {
      const theme = useCreciendoTheme();
      const [isFocused, setIsFocused] = useState(false);

      const hasError = Boolean(error);

      let borderColor = theme.border;
      if (hasError) borderColor = theme.error;
      else if (isFocused) borderColor = theme.actionPrimary;

      const inputContainerStyle: ViewStyle = {
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: 48,
        paddingHorizontal: 12,
        borderRadius: 10,
        backgroundColor: editable ? theme.surface : theme.surfaceSubtle,
        borderWidth: 1,
        borderColor,
      };

      return (
        <RNView style={[styles.container, containerStyle]}>
          {label ? (
            <Text variant="caption" colorRole="secondary" style={styles.label}>
              {label}
            </Text>
          ) : null}

          <RNView style={inputContainerStyle}>
            {leftIcon ? <RNView style={styles.iconSlot}>{leftIcon}</RNView> : null}

            <RNTextInput
              ref={ref}
              editable={editable}
              placeholderTextColor={theme.textMuted}
              style={[
                styles.textInput,
                { color: editable ? theme.textPrimary : theme.textMuted },
                style,
              ]}
              onFocus={(e) => {
                setIsFocused(true);
                onFocus?.(e);
              }}
              onBlur={(e) => {
                setIsFocused(false);
                onBlur?.(e);
              }}
              {...otherProps}
            />

            {rightComponent ? <RNView style={styles.iconSlot}>{rightComponent}</RNView> : null}
          </RNView>

          {hasError ? (
            <Text variant="caption" colorRole="error" style={styles.message}>
              {error}
            </Text>
          ) : hint ? (
            <Text variant="caption" colorRole="muted" style={styles.message}>
              {hint}
            </Text>
          ) : null}
        </RNView>
      );
    }
  )
);

Input.displayName = 'CreciendoInput';

const styles = StyleSheet.create({
  container: {
    alignSelf: 'stretch',
    marginVertical: 4,
  },
  label: {
    marginBottom: 4,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 10,
  },
  iconSlot: {
    marginHorizontal: 4,
  },
  message: {
    marginTop: 4,
  },
});

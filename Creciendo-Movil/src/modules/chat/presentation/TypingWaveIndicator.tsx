import React, { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { useCreciendoTheme } from '../../../ui/semantic-theme';

export interface TypingWaveIndicatorProps {
  dotSize?: number;
  dotColor?: string;
  backgroundColor?: string;
}

export const TypingWaveIndicator: React.FC<TypingWaveIndicatorProps> = ({
  dotSize = 7,
  dotColor,
  backgroundColor,
}) => {
  const theme = useCreciendoTheme();
  const color = dotColor || theme.actionPrimary;
  const bubbleBg = backgroundColor || theme.surface;

  // Three animated values for the wave effect
  const [anim1] = useState(() => new Animated.Value(0));
  const [anim2] = useState(() => new Animated.Value(0));
  const [anim3] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const createBounceAnimation = (anim: Animated.Value, delay: number) => {
      return Animated.sequence([
        Animated.delay(delay),
        Animated.loop(
          Animated.sequence([
            Animated.timing(anim, {
              toValue: -6,
              duration: 260,
              easing: Easing.bezier(0.33, 1, 0.68, 1),
              useNativeDriver: true,
            }),
            Animated.timing(anim, {
              toValue: 0,
              duration: 260,
              easing: Easing.bezier(0.32, 0, 0.67, 0),
              useNativeDriver: true,
            }),
            Animated.delay(300),
          ])
        ),
      ]);
    };

    const animLoop1 = createBounceAnimation(anim1, 0);
    const animLoop2 = createBounceAnimation(anim2, 160);
    const animLoop3 = createBounceAnimation(anim3, 320);

    animLoop1.start();
    animLoop2.start();
    animLoop3.start();

    return () => {
      animLoop1.stop();
      animLoop2.stop();
      animLoop3.stop();
    };
  }, [anim1, anim2, anim3]);

  return (
    <View
      testID="typing-wave-indicator"
      style={[
        styles.bubble,
        {
          backgroundColor: bubbleBg,
          borderColor: theme.cardBorder,
        },
      ]}
      accessibilityRole="progressbar"
      accessibilityLabel="Creciendo IA está escribiendo..."
    >
      <Animated.View
        style={[
          styles.dot,
          {
            width: dotSize,
            height: dotSize,
            borderRadius: dotSize / 2,
            backgroundColor: color,
            transform: [{ translateY: anim1 }],
          },
        ]}
      />
      <Animated.View
        style={[
          styles.dot,
          {
            width: dotSize,
            height: dotSize,
            borderRadius: dotSize / 2,
            backgroundColor: color,
            transform: [{ translateY: anim2 }],
          },
        ]}
      />
      <Animated.View
        style={[
          styles.dot,
          {
            width: dotSize,
            height: dotSize,
            borderRadius: dotSize / 2,
            backgroundColor: color,
            transform: [{ translateY: anim3 }],
          },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  bubble: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    gap: 5,
    marginVertical: 4,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  dot: {
    marginHorizontal: 1.5,
  },
});

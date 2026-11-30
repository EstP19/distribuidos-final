import { Tabs } from 'expo-router';
import React from 'react';
import { View, StyleSheet, type ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import Svg, { Defs, RadialGradient, Stop, Rect } from 'react-native-svg';
import { useCreciendoTheme, DARK_THEME } from '../../../ui/semantic-theme';

interface TabIconProps {
  name: React.ComponentProps<typeof Feather>['name'];
  focused: boolean;
  color: ColorValue;
}

function TabIconWithIndicator({ name, focused, color }: TabIconProps) {
  if (!focused) {
    return (
      <View style={styles.inactiveIconBox}>
        <Feather name={name} size={20} color={typeof color === 'number' ? undefined : color ?? undefined} />
      </View>
    );
  }

  const width = 54;
  const height = 32;
  const rx = 10;
  const swampGreen = '#0C2524'; // Verde pantano profundo modo oscuro

  return (
    <View style={styles.activeIconBox} testID={`tab-indicator-${name}`}>
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient
            id={`tabGradient-${name}`}
            cx="50%"
            cy="50%"
            rx="50%"
            ry="50%"
            fx="50%"
            fy="50%"
          >
            <Stop offset="0%" stopColor={swampGreen} stopOpacity="1" />
            <Stop offset="35%" stopColor={swampGreen} stopOpacity="0.5" />
            <Stop offset="75%" stopColor="#FFFFFF" stopOpacity="1" />

          </RadialGradient>
        </Defs>
        <Rect
          x="0.75"
          y="0.75"
          width={width - 1.5}
          height={height - 1.5}
          rx={rx}
          ry={rx}
          fill={`url(#tabGradient-${name})`}
          stroke="#FFFFFF"
          strokeWidth="1.2"
          strokeOpacity="0.85"
        />
      </Svg>
      <Feather name={name} size={18} color="#FFFFFF" />
    </View>
  );
}

export default function TabsLayout(): React.JSX.Element {
  const theme = useCreciendoTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.actionPrimary || '#38BDF8',
        tabBarInactiveTintColor: theme.textMuted || '#64748B',
        tabBarStyle: {
          backgroundColor: theme.surface,
          borderTopColor: theme.cardBorder || theme.border,
          borderTopWidth: 1,
          height: 62 + insets.bottom,
          paddingBottom: Math.max(insets.bottom, 8),
          paddingTop: 8,
          elevation: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
          letterSpacing: 0.2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Inicio',
          tabBarIcon: ({ color, focused }) => (
            <TabIconWithIndicator name="home" focused={focused} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="vaccines"
        options={{
          title: 'Vacunas',
          tabBarIcon: ({ color, focused }) => (
            <TabIconWithIndicator name="shield" focused={focused} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="growth"
        options={{
          title: 'Crecer',
          tabBarIcon: ({ color, focused }) => (
            <TabIconWithIndicator name="trending-up" focused={focused} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="checkups"
        options={{
          title: 'Controles',
          tabBarIcon: ({ color, focused }) => (
            <TabIconWithIndicator name="calendar" focused={focused} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="medications"
        options={{
          tabBarButton: () => null,
          tabBarItemStyle: { display: 'none' },
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          // Router 58 redirects href:null routes; hide the button, not the route.
          tabBarButton: () => null,
          tabBarItemStyle: { display: 'none' },
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color, focused }) => (
            <TabIconWithIndicator name="user" focused={focused} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          tabBarButton: () => null,
          tabBarItemStyle: { display: 'none' },
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  inactiveIconBox: {
    width: 52,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeIconBox: {
    width: 52,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});

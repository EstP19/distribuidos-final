import React from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export interface HomeScreenProps {
  onStart?: () => void;
  onOpenCatalog?: () => void;
}

export function HomeScreen({ onStart, onOpenCatalog }: HomeScreenProps) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title} accessibilityRole="header">
          Creciendo
        </Text>
        <Text style={styles.subtitle}>
          Organiza y entiende la salud y desarrollo de tu hijo de forma segura.
        </Text>

        <View style={styles.actions}>
          <Pressable
            style={styles.primaryButton}
            accessibilityRole="button"
            accessibilityLabel="Comenzar"
            onPress={onStart}
          >
            <Text style={styles.primaryButtonText}>Comenzar</Text>
          </Pressable>

          <Pressable
            style={styles.secondaryButton}
            accessibilityRole="button"
            accessibilityLabel="Catálogo UI"
            onPress={onOpenCatalog}
          >
            <Text style={styles.secondaryButtonText}>Catálogo UI (Dev)</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: '#475569',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  actions: {
    width: '100%',
    maxWidth: 320,
    gap: 12,
  },
  primaryButton: {
    backgroundColor: '#0284C7',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: '#F1F5F9',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#0369A1',
    fontSize: 14,
    fontWeight: '500',
  },
});

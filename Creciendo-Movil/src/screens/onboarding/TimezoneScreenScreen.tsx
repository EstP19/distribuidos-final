import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { Button, Input, Text, View } from '../../ui';

export interface TimezoneScreenScreenProps {
  initialTimezone?: string;
  onSelectTimezone?: (timezone: string) => void;
  onContinue?: () => void;
  onBack?: () => void;
}

const COMMON_TIMEZONES = [
  'America/Bogota',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Mexico_City',
];

export const TimezoneScreenScreen: React.FC<TimezoneScreenScreenProps> = ({
  initialTimezone = 'America/Bogota',
  onSelectTimezone,
  onContinue,
  onBack,
}) => {
  const [timezone, setTimezone] = useState(initialTimezone);

  const handleTimezoneChange = (tz: string) => {
    setTimezone(tz);
    onSelectTimezone?.(tz);
  };

  return (
    <View style={styles.container} testID="timezone-screen">
      <View style={styles.header}>
        <Text variant="titleLarge" style={styles.title}>
          Zona Horaria
        </Text>
        <Text variant="bodyLarge" colorRole="muted" style={styles.subtitle}>
          Confirma la zona horaria donde vives. Esto garantiza que las alertas de vacunación y recordatorios de crecimiento ocurran en tu hora local.
        </Text>
      </View>

      <View style={styles.inputContainer}>
        <Input
          label="Zona Horaria (IANA)"
          value={timezone}
          onChangeText={handleTimezoneChange}
          placeholder="Ej. America/Bogota"
          autoCapitalize="none"
          testID="timezone-input"
        />

        <Text variant="caption" colorRole="muted" style={styles.hintText}>
          Zonas sugeridas:
        </Text>

        <View style={styles.pillsContainer}>
          {COMMON_TIMEZONES.map((tz) => (
            <TouchableOpacity
              key={tz}
              onPress={() => handleTimezoneChange(tz)}
              style={[styles.pill, timezone === tz && styles.activePill]}
              accessibilityRole="button"
              testID={`tz-pill-${tz}`}
            >
              <Text
                variant="caption"
                colorRole={timezone === tz ? 'action' : 'primary'}
                style={timezone === tz ? styles.activePillText : undefined}
              >
                {tz}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.footer}>
        {onBack && (
          <TouchableOpacity onPress={onBack} accessibilityRole="button" style={styles.backButton}>
            <Text variant="bodyMedium" colorRole="action">
              Volver
            </Text>
          </TouchableOpacity>
        )}

        <Button
          onPress={onContinue}
          disabled={!timezone.trim()}
          variant="default"
          fullWidth
          testID="continue-button"
        >
          Confirmar Zona Horaria
        </Button>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
  },
  header: {
    marginTop: 32,
    gap: 8,
  },
  title: {
    fontWeight: '700',
    color: '#0F172A',
  },
  subtitle: {
    lineHeight: 22,
  },
  inputContainer: {
    gap: 12,
    marginVertical: 24,
  },
  hintText: {
    marginTop: 8,
  },
  pillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
  },
  activePill: {
    backgroundColor: '#E0F2FE',
    borderColor: '#0EA5E9',
    borderWidth: 1,
  },
  activePillText: {
    fontWeight: '600',
  },
  footer: {
    gap: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  backButton: {
    paddingVertical: 8,
  },
});

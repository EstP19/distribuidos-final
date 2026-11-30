import React from 'react';
import { StyleSheet } from 'react-native';
import { Card, CardContent, Text } from '../../../ui';

export interface UnknownWidgetFallbackProps {
  name: string;
  version: string;
  payload?: Record<string, any>;
}

export const UnknownWidgetFallback: React.FC<UnknownWidgetFallbackProps> = ({
  name,
  version,
}) => {
  return (
    <Card testID="unknown-widget-fallback" style={styles.card}>
      <CardContent style={styles.content}>
        <Text variant="caption" style={styles.text}>
          🧩 Contenido interactivo no compatible ({name} v{version}). Por favor actualiza la aplicación.
        </Text>
      </CardContent>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#F1F5F9',
    borderColor: '#CBD5E1',
    marginVertical: 4,
    borderRadius: 8,
  },
  content: {
    padding: 10,
  },
  text: {
    color: '#475569',
  },
});

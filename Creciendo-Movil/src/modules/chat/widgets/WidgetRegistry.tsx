import React from 'react';
import { StyleSheet } from 'react-native';
import { Card, CardContent, Text } from '../../../ui';
import { getWidgetPresenter } from './registry';

export interface WidgetRegistryWidgetProps {
  name: string;
  version: string;
  payload: Record<string, any>;
}

export const WidgetRegistryWidget: React.FC<WidgetRegistryWidgetProps> = ({
  name,
  version,
  payload,
}) => {
  const Presenter = getWidgetPresenter(name, version);

  if (Presenter) {
    return React.createElement(Presenter, { name, version, payload });
  }

  return (
    <Card testID="unknown-widget-fallback" style={styles.fallbackCard}>
      <CardContent style={styles.fallbackContent}>
        <Text variant="caption" style={styles.fallbackText}>
          🧩 Contenido interactivo no compatible ({name} v{version}). Por favor actualiza la aplicación.
        </Text>
      </CardContent>
    </Card>
  );
};


const styles = StyleSheet.create({
  fallbackCard: {
    backgroundColor: '#F1F5F9',
    borderColor: '#CBD5E1',
    marginVertical: 4,
  },
  fallbackContent: {
    padding: 10,
  },
  fallbackText: {
    color: '#475569',
  },
});

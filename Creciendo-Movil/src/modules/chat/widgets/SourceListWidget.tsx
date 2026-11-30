import React from 'react';
import { StyleSheet } from 'react-native';
import { Card, CardContent, Text, View } from '../../../ui';
import { registerWidgetPresenter } from './registry';

export interface SourceItem {
  title: string;
  organization?: string;
  year?: number;
  url?: string;
}

export interface SourceListPayload {
  sources?: SourceItem[];
}

export interface SourceListWidgetProps {
  name: string;
  version: string;
  payload: SourceListPayload;
}

export const SourceListWidget: React.FC<SourceListWidgetProps> = ({
  payload,
}) => {
  const sources = payload.sources ?? [];

  return (
    <Card testID="source-list-widget" style={styles.card}>
      <CardContent style={styles.content}>
        <Text variant="titleMedium" style={styles.title}>
          📚 Fuentes y Guías Médicas Consultadas
        </Text>

        {sources.length > 0 ? (
          <View style={styles.list}>
            {sources.map((item, idx) => (
              <View key={idx} style={styles.sourceBox}>
                <Text variant="bodyMedium" style={styles.sourceTitle}>
                  {item.title}
                </Text>
                {item.organization || item.year ? (
                  <Text variant="caption" colorRole="muted">
                    {`${item.organization ?? ''}${item.organization && item.year ? ' • ' : ''}${item.year ?? ''}`}
                  </Text>
                ) : null}
              </View>
            ))}
          </View>
        ) : (
          <Text variant="caption" colorRole="muted">
            Basado en protocolos vigentes del Ministerio de Salud y AAP/OMS.
          </Text>
        )}
      </CardContent>
    </Card>
  );
};

// Register in widget registry
registerWidgetPresenter('source_list', '1.0.0', SourceListWidget as any);
registerWidgetPresenter('source_list', 'sources.list.v1', SourceListWidget as any);
registerWidgetPresenter('sources.list.v1', 'sources.list.v1', SourceListWidget as any);

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0',
    marginVertical: 4,
    borderRadius: 12,
  },
  content: {
    padding: 12,
    gap: 8,
  },
  title: {
    color: '#334155',
    fontWeight: '600',
  },
  list: {
    gap: 8,
  },
  sourceBox: {
    backgroundColor: '#FFFFFF',
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  sourceTitle: {
    color: '#0F172A',
    fontWeight: '500',
  },
});

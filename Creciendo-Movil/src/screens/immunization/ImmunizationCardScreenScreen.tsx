import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button } from '../../ui/button';
import { Card, CardContent } from '../../ui/card';
import { Text } from '../../ui/text';

export interface ImmunizationCardScreenScreenProps {
  childName?: string;
  pdfUrl?: string;
  generatedAt?: string;
  onShareCard?: () => void;
  onDownloadPdf?: () => void;
}

export function ImmunizationCardScreenScreen({
  childName,
  pdfUrl,
  generatedAt,
  onShareCard,
  onDownloadPdf,
}: ImmunizationCardScreenScreenProps): React.JSX.Element {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title} testID="card-screen-title">
        Carné de Vacunación (No Oficial)
      </Text>
      <Text style={styles.subtitle}>
        Documento informativo de la historia de vacunación {childName ? `para ${childName}` : ''}.
      </Text>

      <Card style={styles.disclaimerCard} testID="card-disclaimer-card">
        <CardContent style={styles.cardContent}>
          <Text style={styles.disclaimerTitle}>Aviso de Documento No Oficial</Text>
          <Text style={styles.disclaimerText}>
            Este carné es un resumen informativo generado a partir de los datos registrados por el guardián.
            No reemplaza el carné oficial de vacunación del sistema nacional de salud ni constituye una certificación médica formal.
          </Text>
        </CardContent>
      </Card>

      {pdfUrl && <Card style={styles.previewCard} testID="card-preview-card">
        <CardContent style={styles.cardContent}>
          <Text style={styles.previewTitle}>Resumen de Carné - {childName}</Text>
          {generatedAt && <Text style={styles.metaText}>Generado el: {generatedAt}</Text>}
          <Text style={styles.metaText}>Estado del enlace: PDF listo para descargar</Text>
        </CardContent>
      </Card>}

      <View style={styles.actionsContainer}>
        {pdfUrl && onShareCard && <Button testID="share-card-btn" onPress={onShareCard}>
          Compartir Carné (PDF)
        </Button>}
        {pdfUrl && onDownloadPdf && <Button testID="download-pdf-btn" variant="outline" onPress={onDownloadPdf}>
          Descargar Archivo Local
        </Button>}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    padding: 16,
    gap: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 18,
  },
  disclaimerCard: {
    backgroundColor: '#FEF2F2',
    borderColor: '#F87171',
    borderWidth: 1,
    padding: 12,
  },
  cardContent: {
    gap: 6,
  },
  disclaimerTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#991B1B',
  },
  disclaimerText: {
    fontSize: 12,
    color: '#7F1D1D',
    lineHeight: 17,
  },
  previewCard: {
    backgroundColor: '#F8FAFC',
    padding: 16,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
  },
  metaText: {
    fontSize: 12,
    color: '#64748B',
  },
  actionsContainer: {
    gap: 12,
    marginTop: 8,
  },
});

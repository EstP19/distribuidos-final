import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button } from '../../ui/button';
import { Card, CardContent } from '../../ui/card';
import { Text } from '../../ui/text';

export interface CardCaptureEntryScreenProps {
  childName?: string;
  onTakePhoto?: () => void;
  onSelectFile?: () => void;
}

export function CardCaptureEntryScreen({
  childName = 'Mateo',
  onTakePhoto,
  onSelectFile,
}: CardCaptureEntryScreenProps): React.JSX.Element {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title} testID="card-capture-title">
        Capturar Carné de Vacunación
      </Text>
      <Text style={styles.subtitle}>
        Digitaliza el carné físico de vacunación de {childName} mediante foto o archivo PDF/imagen.
      </Text>

      <Card style={styles.noticeCard} testID="privacy-notice-card">
        <CardContent style={styles.cardContent}>
          <Text style={styles.noticeTitle}>Aviso de Privacidad y Validación</Text>
          <Text style={styles.noticeText}>
            • Los datos extraídos mediante OCR no se aplican automáticamente.{'\n'}
            • Siempre deberás revisar y confirmar cada vacuna detectada.{'\n'}
            • La imagen capturada es privada y se procesa de forma segura con encriptación.
          </Text>
        </CardContent>
      </Card>

      <View style={styles.actionsContainer}>
        <Button testID="take-photo-btn" onPress={onTakePhoto}>
          Tomar Foto con Cámara
        </Button>
        <Button testID="select-file-btn" variant="outline" onPress={onSelectFile}>
          Seleccionar Imagen o PDF
        </Button>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  content: {
    padding: 16,
    gap: 16,
    paddingBottom: 32,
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
  noticeCard: {
    backgroundColor: '#F0F9FF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    padding: 16,
  },
  cardContent: {
    gap: 8,
  },
  noticeTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0369A1',
  },
  noticeText: {
    fontSize: 12,
    color: '#0C4A6E',
    lineHeight: 18,
  },
  actionsContainer: {
    gap: 12,
    marginTop: 8,
  },
});

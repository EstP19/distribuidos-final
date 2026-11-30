import React, { useState } from 'react';
import { Image, StyleSheet } from 'react-native';
import { Button, Card, CardContent, Text, View } from '../../ui';
import { CanonicalDocumentPurpose } from '../../modules/documents/document-contracts';
import { isLocalDocumentUri } from '../../modules/documents/browser-file';

export interface PreviewAttachment { readonly fileName: string; readonly fileUri: string; readonly mimeType: string; readonly sizeBytes?: number }
export interface AttachmentPreviewScreenScreenProps { readonly fileName?: string; readonly fileUri?: string; readonly mimeType?: string; readonly sizeBytes?: number; readonly attachments?: readonly PreviewAttachment[]; readonly purpose?: CanonicalDocumentPurpose; readonly childName?: string; readonly onConfirmUpload?: () => void; readonly onRetakeOrRemove?: () => void }
const purposeLabel = (purpose: CanonicalDocumentPurpose): string => ({ avatar: 'Imagen de perfil', vaccine_record: 'Carné de vacunación', clinical_attachment: 'Documento clínico', generated_report: 'Informe generado', clinical_source: 'Fuente clínica' })[purpose];

export const AttachmentPreviewScreenScreen: React.FC<AttachmentPreviewScreenScreenProps> = ({ fileName = 'Archivo seleccionado', fileUri, mimeType = 'application/octet-stream', sizeBytes = 0, attachments, purpose = 'clinical_attachment', childName = 'el niño seleccionado', onConfirmUpload, onRetakeOrRemove }) => {
  const [consent, setConsent] = useState(false);
  const selectedAttachments: readonly PreviewAttachment[] = attachments?.length ? attachments : [{ fileName, fileUri: fileUri ?? '', mimeType, sizeBytes }];
  const validFile = selectedAttachments.length > 0 && selectedAttachments.every((attachment) => isLocalDocumentUri(attachment.fileUri));
  const previewImage = selectedAttachments.find((attachment) => attachment.mimeType.startsWith('image/') && isLocalDocumentUri(attachment.fileUri));
  const sizeLabel = (value?: number): string => value && value > 0 ? `${(value / (1024 * 1024)).toFixed(1)} MB` : 'Tamaño pendiente de validar';
  const attachmentCountLabel = selectedAttachments.length === 1 ? 'archivo' : 'archivos';
  return <View style={styles.container} testID="attachment-preview-screen">
    <Card style={styles.previewCard}><CardContent style={styles.previewContent}><Text variant="titleMedium" style={styles.title}>Confirmar vista previa</Text><Text variant="bodyMedium" colorRole="muted">Revisa el archivo antes de transferirlo al espacio privado de {childName}.</Text>
      {validFile ? (previewImage ? <Image source={{ uri: previewImage.fileUri }} style={styles.imagePreview} accessibilityLabel={`Vista previa de ${previewImage.fileName}`} resizeMode="contain" /> : <View style={styles.fileBox}><Text variant="titleMedium">Documento</Text><Text variant="bodyMedium">Los archivos se guardarán como adjuntos privados.</Text></View>) : <Text variant="bodyMedium" colorRole="error" accessibilityRole="alert" testID="preview-invalid-file">No se encontró un archivo válido para previsualizar.</Text>}
      <Text variant="bodyMedium" style={styles.fileNameText}>{selectedAttachments.length} {attachmentCountLabel} seleccionado{selectedAttachments.length === 1 ? '' : 's'}</Text>
      {selectedAttachments.map((attachment) => <View style={styles.fileBox} key={attachment.fileUri}><Text variant="bodyMedium" style={styles.fileNameText}>{attachment.fileName}</Text><Text variant="caption" colorRole="muted">Tipo: {attachment.mimeType} · {sizeLabel(attachment.sizeBytes)}</Text></View>)}
      <View style={styles.metaRow}><Text variant="caption" colorRole="muted">Propósito:</Text><Text variant="bodyMedium" style={styles.purposeText}>{purposeLabel(purpose)}</Text></View>
      <Text variant="caption" colorRole="muted" style={styles.privacyNotice}>El archivo se transfiere de forma segura y queda visible únicamente dentro del espacio de cuidado autorizado.</Text>
      <Button variant="outline" onPress={() => setConsent(!consent)} accessibilityRole="checkbox" accessibilityState={{ checked: consent }} accessibilityLabel={`Confirmo que deseo transferir ${attachmentCountLabel}`} testID="preview-consent-button"><Text>{consent ? '☑ ' : '☐ '}Confirmo la transferencia privada</Text></Button>
    </CardContent></Card>
    <View style={styles.actionsBar}>{onRetakeOrRemove && <Button variant="outline" onPress={onRetakeOrRemove} accessibilityLabel="Eliminar o volver a seleccionar archivos" testID="preview-retake-button"><Text>Reemplazar</Text></Button>}<Button variant="default" onPress={onConfirmUpload} disabled={!validFile || !consent} accessibilityLabel={`Confirmar y subir ${attachmentCountLabel}`} testID="preview-confirm-upload-button"><Text>Confirmar y subir</Text></Button></View>
  </View>;
};
const styles = StyleSheet.create({ container: { flex: 1, padding: 16, gap: 16, backgroundColor: '#F8FAFC', justifyContent: 'space-between' }, previewCard: { backgroundColor: '#FFFFFF', borderColor: '#E2E8F0' }, previewContent: { gap: 16 }, title: { fontWeight: '700', color: '#0F172A' }, imagePreview: { width: '100%', height: 220, borderRadius: 12, backgroundColor: '#F1F5F9' }, fileBox: { padding: 16, borderRadius: 12, backgroundColor: '#F1F5F9', gap: 4 }, fileNameText: { fontWeight: '600', color: '#0F172A' }, metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 4 }, purposeText: { fontWeight: '600', color: '#0284C7' }, privacyNotice: { padding: 12, borderRadius: 8, backgroundColor: '#F0F9FF' }, actionsBar: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginBottom: 16 } });

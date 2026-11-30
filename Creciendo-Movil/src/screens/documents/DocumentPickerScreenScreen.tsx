import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { Button, Card, CardContent, Text, View } from '../../ui';

export interface DocumentItem { readonly id: string; readonly uri: string; readonly name: string; readonly sizeBytes: number; readonly mimeType: string }
export interface DocumentPickerScreenScreenProps { readonly allowedTypes?: readonly string[]; readonly maxSizeBytes?: number; readonly pickDocument?: () => Promise<DocumentItem | null>; readonly onSelectDocument?: (doc: DocumentItem) => void; readonly onCancel?: () => void }

export const DocumentPickerScreenScreen: React.FC<DocumentPickerScreenScreenProps> = ({ allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'], maxSizeBytes = 10 * 1024 * 1024, pickDocument, onSelectDocument, onCancel }) => {
  const [selectedFile, setSelectedFile] = useState<DocumentItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const choose = async () => {
    if (!pickDocument || loading) return;
    setLoading(true); setError(null);
    try {
      const file = await pickDocument();
      if (!file) return;
      const allowed = allowedTypes.some((type) => type.endsWith('/*') ? file.mimeType.startsWith(`${type.slice(0, -1)}`) : file.mimeType === type);
      if (!allowed) { setSelectedFile(null); setError('Este tipo de archivo no está permitido.'); return; }
      setSelectedFile(file);
    } catch { setError('No se pudo abrir el selector de archivos. Intenta de nuevo.'); }
    finally { setLoading(false); }
  };
  const isTooLarge = Boolean(selectedFile && selectedFile.sizeBytes > maxSizeBytes);
  return <View style={styles.container} testID="document-picker-screen">
    <Card style={styles.headerCard}><CardContent style={styles.headerContent}><Text variant="titleMedium" style={styles.title}>Seleccionar archivo</Text><Text variant="bodyMedium" colorRole="muted">Elige un PDF o imagen. Máximo {Math.round(maxSizeBytes / (1024 * 1024))} MB.</Text></CardContent></Card>
    <Button variant="outline" onPress={() => { void choose(); }} disabled={loading} accessibilityLabel={loading ? 'Abriendo selector de archivos' : 'Abrir selector de archivos'} testID="open-document-picker-button">{loading ? 'Abriendo…' : 'Elegir archivo'}</Button>
    {selectedFile && <TouchableOpacity onPress={() => setSelectedFile(selectedFile)} accessibilityRole="radio" accessibilityState={{ checked: true }} accessibilityLabel={`Archivo seleccionado ${selectedFile.name}, tamaño ${Math.round(selectedFile.sizeBytes / 1024)} kilobytes`} style={styles.listItem} testID={`document-item-${selectedFile.id}`}><View style={styles.itemInfo}><Text variant="bodyMedium" style={styles.fileName}>{selectedFile.name}</Text><Text variant="caption" colorRole="muted">{(selectedFile.sizeBytes / (1024 * 1024)).toFixed(1)} MB</Text></View><Text variant="caption" style={styles.checkmark}>Seleccionado</Text></TouchableOpacity>}
    {isTooLarge && <Card style={styles.errorCard} testID="document-size-error"><CardContent style={styles.errorContent}><Text variant="bodyMedium" colorRole="error" accessibilityRole="alert">El archivo excede el tamaño máximo permitido.</Text></CardContent></Card>}
    {error && <Text variant="bodyMedium" colorRole="muted" accessibilityRole="alert">{error}</Text>}
    <View style={styles.actionsBar}>{onCancel && <Button variant="outline" onPress={onCancel} accessibilityLabel="Cancelar selección de archivo" testID="document-picker-cancel-button"><Text>Cancelar</Text></Button>}<Button variant="default" onPress={() => selectedFile && !isTooLarge && onSelectDocument?.(selectedFile)} disabled={!selectedFile || isTooLarge} accessibilityLabel="Confirmar selección de documento" testID="document-picker-confirm-button"><Text>Confirmar</Text></Button></View>
  </View>;
};
const styles = StyleSheet.create({ container: { flex: 1, padding: 16, gap: 16, backgroundColor: '#F8FAFC' }, headerCard: { backgroundColor: '#FFFFFF', borderColor: '#E2E8F0' }, headerContent: { gap: 4 }, title: { fontWeight: '700', color: '#0F172A' }, listItem: { padding: 16, borderRadius: 12, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#38BDF8', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 56 }, itemInfo: { gap: 2 }, fileName: { fontWeight: '600', color: '#0F172A' }, checkmark: { color: '#0284C7', fontWeight: '700' }, errorCard: { backgroundColor: '#FEF2F2', borderColor: '#FCA5A5' }, errorContent: { padding: 12 }, actionsBar: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 } });

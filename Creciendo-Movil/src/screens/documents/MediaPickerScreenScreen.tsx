import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';
import { Button, Card, CardContent, Text, View } from '../../ui';

export interface MediaItem { readonly id: string; readonly uri: string; readonly name: string; readonly type: 'image' | 'video'; readonly mimeType?: string; readonly sizeBytes?: number }
export interface MediaPickerScreenScreenProps { readonly maxSelections?: number; readonly pickMedia?: () => Promise<readonly MediaItem[]>; readonly onSelectMedia?: (items: readonly MediaItem[]) => void; readonly onCancel?: () => void }

export const MediaPickerScreenScreen: React.FC<MediaPickerScreenScreenProps> = ({ maxSelections = 5, pickMedia, onSelectMedia, onCancel }) => {
  const [items, setItems] = useState<readonly MediaItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<readonly string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const choose = async () => {
    if (!pickMedia || loading) return;
    setLoading(true); setError(null);
    try { setItems((await pickMedia()).slice(0, maxSelections)); setSelectedIds([]); }
    catch { setError('No se pudo abrir la galería. Intenta de nuevo.'); }
    finally { setLoading(false); }
  };
  const toggle = (id: string) => setSelectedIds(selectedIds.includes(id) ? selectedIds.filter((item) => item !== id) : selectedIds.length < maxSelections ? [...selectedIds, id] : selectedIds);
  return <View style={styles.container} testID="media-picker-screen">
    <Card style={styles.headerCard}><CardContent style={styles.headerContent}><Text variant="titleMedium" style={styles.title}>Galería de fotos</Text><Text variant="bodyMedium" colorRole="muted">Selecciona hasta {maxSelections} archivos para adjuntar al expediente. La selección permanece local hasta confirmar.</Text></CardContent></Card>
    <Button variant="outline" onPress={() => { void choose(); }} disabled={loading} accessibilityLabel={loading ? 'Abriendo galería' : 'Abrir galería de fotos'} testID="open-media-library-button">{loading ? 'Abriendo…' : 'Abrir galería'}</Button>
    {error && <Text variant="bodyMedium" colorRole="muted" accessibilityRole="alert">{error}</Text>}
    <View style={styles.grid}>{items.map((item) => { const selected = selectedIds.includes(item.id); return <TouchableOpacity key={item.id} onPress={() => toggle(item.id)} accessibilityRole="checkbox" accessibilityState={{ checked: selected }} accessibilityLabel={`Seleccionar ${item.name}`} style={[styles.gridItem, selected && styles.gridItemSelected]} testID={`media-item-${item.id}`}><Text variant="bodyMedium" style={styles.itemText}>{item.name}</Text>{selected && <Text variant="caption" style={styles.checkmark}>Seleccionado</Text>}</TouchableOpacity>; })}</View>
    <View style={styles.actionsBar}>{onCancel && <Button variant="outline" onPress={onCancel} accessibilityLabel="Cancelar selección" testID="media-picker-cancel-button"><Text>Cancelar</Text></Button>}<Button variant="default" onPress={() => onSelectMedia?.(items.filter((item) => selectedIds.includes(item.id)))} disabled={selectedIds.length === 0} accessibilityLabel={`Adjuntar ${selectedIds.length} archivos`} testID="media-picker-confirm-button"><Text>Adjuntar ({selectedIds.length})</Text></Button></View>
  </View>;
};
const styles = StyleSheet.create({ container: { flex: 1, padding: 16, gap: 16, backgroundColor: '#F8FAFC' }, headerCard: { backgroundColor: '#FFFFFF', borderColor: '#E2E8F0' }, headerContent: { gap: 4 }, title: { fontWeight: '700', color: '#0F172A' }, grid: { flex: 1, gap: 12 }, gridItem: { padding: 16, borderRadius: 12, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 52 }, gridItemSelected: { borderColor: '#38BDF8', backgroundColor: '#F0F9FF' }, itemText: { color: '#1E293B' }, checkmark: { color: '#0284C7', fontWeight: '700' }, actionsBar: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 } });

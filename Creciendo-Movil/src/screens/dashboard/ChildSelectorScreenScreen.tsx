import React from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet } from 'react-native';
import { Button, Card, CardContent, Text, useCreciendoTheme, View } from '../../ui';

export interface ChildItem { childId: string; childFirstName: string; birthDate: string; careSpaceId: string; careSpaceName: string; countryOfCare: 'CO' | 'US'; timeZone: string }
export interface ChildSelectorScreenScreenProps {
  childrenList?: readonly ChildItem[];
  activeChildId?: string;
  isLoading?: boolean;
  errorMessage?: string;
  isSelecting?: boolean;
  onRetry?: () => void;
  onSelectChild?: (child: ChildItem) => void;
  onAddSibling?: () => void;
  onClose?: () => void;
}

export const ChildSelectorScreenScreen: React.FC<ChildSelectorScreenScreenProps> = ({ childrenList = [], activeChildId, isLoading = false, errorMessage, isSelecting = false, onRetry, onSelectChild, onAddSibling, onClose }) => {
  const theme = useCreciendoTheme();
  return (
    <View style={[styles.container, { backgroundColor: theme.background }]} testID="child-selector-screen">
      <View style={styles.header}><Text variant="titleLarge" colorRole="primary" accessibilityRole="header">Seleccionar niño/a</Text><Text variant="bodyMedium" colorRole="muted">Elige el expediente autorizado que quieres consultar.</Text></View>
      {isLoading ? <View style={styles.feedback}><ActivityIndicator color={theme.actionPrimary} accessibilityLabel="Cargando niños" /><Text colorRole="muted">Cargando niños…</Text></View> : errorMessage ? (
        <View style={styles.feedback} accessibilityRole="alert"><Text colorRole="primary">{errorMessage}</Text><Button onPress={onRetry} variant="outline" accessibilityLabel="Reintentar carga de niños">Reintentar</Button></View>
      ) : (
        <FlatList data={childrenList} keyExtractor={(item) => item.childId} style={styles.list} contentContainerStyle={childrenList.length === 0 ? styles.emptyList : styles.listContent} ListEmptyComponent={<Text colorRole="muted" style={styles.emptyText}>No hay niños autorizados en este espacio.</Text>} renderItem={({ item }) => {
          const selected = item.childId === activeChildId;
          return <Pressable onPress={() => onSelectChild?.(item)} disabled={isSelecting} accessibilityRole="button" accessibilityLabel={`Seleccionar expediente de ${item.childFirstName}`} accessibilityState={{ selected, disabled: isSelecting }} style={({ pressed }) => [styles.cardPressable, pressed && !isSelecting && styles.pressed]} testID={`child-item-${item.childId}`}>
            <Card style={[styles.card, { backgroundColor: theme.surface, borderColor: selected ? theme.actionPrimary : theme.border }, selected && { backgroundColor: theme.actionSecondary }]}><CardContent style={styles.cardContent}><View style={[styles.avatar, { backgroundColor: theme.actionSecondary }]}><Text colorRole="action" style={styles.avatarText}>{item.childFirstName.slice(0, 2).toUpperCase()}</Text></View><View style={styles.childInfo}><Text variant="bodyLarge" colorRole="primary" style={styles.childName}>{item.childFirstName}</Text><Text variant="caption" colorRole="muted">Nació: {item.birthDate}</Text></View>{selected ? <Text variant="caption" colorRole="action" accessibilityLabel="Expediente activo">Activo</Text> : null}</CardContent></Card>
          </Pressable>;
        }} />
      )}
      <View style={styles.footer}><Button onPress={onAddSibling} variant="outline" fullWidth disabled={isSelecting} accessibilityLabel="Agregar otro niño" testID="add-sibling-button">+ Agregar niño/a</Button>{onClose ? <Pressable onPress={onClose} disabled={isSelecting} accessibilityRole="button" accessibilityLabel="Cerrar selector" style={styles.closeButton}><Text colorRole="action">Cerrar</Text></Pressable> : null}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24 }, header: { marginTop: 16, marginBottom: 16, gap: 4 }, list: { flex: 1 }, listContent: { gap: 12 }, emptyList: { flexGrow: 1, justifyContent: 'center' }, emptyText: { textAlign: 'center' }, feedback: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }, cardPressable: { minHeight: 76 }, pressed: { opacity: 0.75 }, card: {}, cardContent: { flexDirection: 'row', alignItems: 'center', gap: 12 }, avatar: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }, avatarText: { fontWeight: '700' }, childInfo: { flex: 1, gap: 2 }, childName: { fontWeight: '700' }, footer: { marginTop: 16, gap: 12, alignItems: 'center' }, closeButton: { minHeight: 44, minWidth: 44, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' },
});

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ComponentRef, type ReactNode } from 'react';
import {
  AccessibilityInfo, BackHandler, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View,
  type ModalProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { dialogStore } from './app-dialog-store';
import { useCreciendoTheme } from './semantic-theme';
import { createGlassShadow } from './shadows';

function useDialog(surface?: symbol) {
  const state = useSyncExternalStore(dialogStore.subscribe, dialogStore.getSnapshot);
  return state.surface === surface ? state.dialog : undefined;
}

function DialogSurface({ surface }: { surface?: symbol }) {
  const dialog = useDialog(surface);
  const theme = useCreciendoTheme();
  const heading = useRef<ComponentRef<typeof Text>>(null);
  const isWeb = Platform.OS === 'web';
  const destructive = dialog?.actions.some(action => action.style === 'destructive');

  useEffect(() => {
    if (!dialog || isWeb) return;
    const frame = requestAnimationFrame(() => {
      const handle = heading.current;
      if (handle != null) AccessibilityInfo.sendAccessibilityEvent(handle, 'focus');
    });
    return () => cancelAnimationFrame(frame);
  }, [dialog, isWeb]);

  useEffect(() => {
    if (!dialog || surface || isWeb) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      dismissDialog(dialog);
      return true;
    });
    return () => subscription.remove();
  }, [dialog, surface, isWeb]);

  if (!dialog) return null;

  const cancel = dialog.actions.find(action => action.style === 'cancel');
  const actions = dialog.actions.filter(action => action.style !== 'cancel');
  if (cancel) actions.push(cancel);

  const content = (
    <View style={styles.overlay} accessibilityViewIsModal testID="creciendo-app-dialog"
      tabIndex={isWeb ? -1 : undefined} onAccessibilityEscape={() => dismissDialog(dialog)}>
      <SafeAreaView style={styles.safeArea}>
        <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.cardBorder }]}>
          <ScrollView bounces={false} keyboardShouldPersistTaps="always" contentContainerStyle={styles.content}>
            <View accessible={false} style={[styles.icon, {
              backgroundColor: destructive ? theme.errorBackground : theme.surfaceSubtle,
            }]}>
              <Feather name={destructive ? 'alert-triangle' : 'info'} size={23}
                color={destructive ? theme.error : theme.actionPrimary} />
            </View>
            <Text ref={heading} accessibilityRole="header" style={[styles.title, { color: theme.textPrimary }]}>
              {dialog.title}
            </Text>
            {dialog.message ? <Text style={[styles.message, { color: theme.textSecondary }]}>{dialog.message}</Text> : null}
            <View style={styles.actions}>
              {actions.map((action, index) => {
                const isDestructive = action.style === 'destructive';
                const primary = actions.length - Number(Boolean(cancel)) === 1 && action !== cancel;
                return (
                  <Pressable key={index} accessibilityRole="button"
                    style={({ pressed }) => [styles.button, {
                      backgroundColor: isDestructive ? theme.errorBackground : primary ? theme.actionPrimary : theme.actionSecondary,
                      opacity: pressed ? 0.78 : 1,
                    }]}
                    onPress={() => dialogStore.close(dialog, action)}>
                    <Text style={[styles.buttonText, {
                      color: isDestructive ? theme.error : primary ? theme.actionPrimaryText : theme.actionSecondaryText,
                    }]}>{action.text ?? 'Entendido'}</Text>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
        </View>
      </SafeAreaView>
    </View>
  );

  if (!isWeb) return content;

  return (
    <Modal visible transparent accessibilityLabel={dialog.title} onRequestClose={() => dismissDialog(dialog)}>
      {content}
    </Modal>
  );
}

function dismissDialog(dialog: NonNullable<ReturnType<typeof useDialog>>) {
  const cancel = dialog.actions.find(action => action.style === 'cancel');
  if (cancel || dialog.actions.length === 1 && !dialog.actions[0].onPress) {
    dialogStore.close(dialog, cancel);
  }
}

export function AppDialogRoot({ children }: { children: ReactNode }) {
  useLayoutEffect(() => () => dialogStore.reset(), []);
  const dialog = useDialog();
  return (
    <View style={styles.fill}>
      <View style={styles.fill} pointerEvents={dialog ? 'none' : 'auto'}
        accessibilityElementsHidden={Boolean(dialog)}
        importantForAccessibility={dialog ? 'no-hide-descendants' : 'auto'}>
        {children}
      </View>
      <DialogSurface />
    </View>
  );
}

// Render over the open form's native surface instead of presenting a second native Modal.
export function DialogAwareModal({ children, visible = true, onRequestClose, ...props }: ModalProps) {
  const [surface] = useState(() => Symbol('native modal'));
  useLayoutEffect(() => visible && Platform.OS !== 'web' ? dialogStore.attach(surface) : undefined, [surface, visible]);
  const dialog = useDialog(surface);
  return (
    <Modal {...props} visible={visible}
      onRequestClose={event => dialog ? dismissDialog(dialog) : onRequestClose?.(event)}>
      <View style={styles.fill}>
        <View style={styles.fill} pointerEvents={dialog ? 'none' : 'auto'}
          accessibilityElementsHidden={Boolean(dialog)}
          importantForAccessibility={dialog ? 'no-hide-descendants' : 'auto'}>
          {children}
        </View>
        <DialogSurface surface={surface} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  overlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(10, 24, 28, 0.62)', zIndex: 100 },
  safeArea: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24, paddingVertical: 16 },
  card: { width: '100%', maxWidth: 420, maxHeight: '100%', borderRadius: 24, borderWidth: 1, ...createGlassShadow(12, 24, 0.24) },
  content: { padding: 24, gap: 12 },
  icon: { width: 46, height: 46, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 21, fontWeight: '700' },
  message: { fontSize: 16, lineHeight: 23 },
  actions: { marginTop: 8, gap: 8 },
  button: { minHeight: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 12 },
  buttonText: { fontSize: 16, fontWeight: '700', textAlign: 'center' },
});

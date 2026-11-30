import React, { useState } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, View as RNView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { AIPolicyModal, Text, useCreciendoTheme } from '../../ui';

export type ThemeMode = 'light' | 'dark' | 'system';

export interface AccountSettingsScreenScreenProps {
  guardianEmail?: string;
  guardianName?: string;
  careSpaceName?: string;
  themeMode?: ThemeMode;
  onThemeModeChange?: (mode: ThemeMode) => void;
  onOpenChildSelector?: () => void;
  onSignOut?: () => void;
}

type RowProps = {
  testID: string;
  label: string;
  description?: string;
  icon: React.ReactNode;
  onPress?: () => void;
  trailing?: React.ReactNode;
};

const Row: React.FC<RowProps> = ({ testID, label, description, icon, onPress, trailing }) => {
  const theme = useCreciendoTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityLabel={description ? `${label}, ${description}` : label}
      style={({ pressed }) => [styles.row, pressed && onPress ? styles.rowPressed : null]}
      testID={testID}
    >
      <RNView style={styles.rowIcon}>{icon}</RNView>
      <RNView style={styles.rowText}>
        <Text colorRole="primary" style={styles.rowLabel}>{label}</Text>
        {description ? <Text colorRole="muted" variant="caption">{description}</Text> : null}
      </RNView>
      {trailing ?? <Feather name="chevron-right" size={18} color={theme.textMuted} />}
    </Pressable>
  );
};

export const AccountSettingsScreenScreen: React.FC<AccountSettingsScreenScreenProps> = ({
  guardianEmail,
  guardianName,
  careSpaceName,
  themeMode: initialThemeMode = 'system',
  onThemeModeChange,
  onOpenChildSelector,
  onSignOut,
}) => {
  const theme = useCreciendoTheme();
  const [themeMode, setThemeMode] = useState<ThemeMode>(initialThemeMode);
  const [themeModalVisible, setThemeModalVisible] = useState(false);
  const [aiPolicyModalVisible, setAiPolicyModalVisible] = useState(false);
  const themeLabels: Record<ThemeMode, string> = { light: 'Claro', dark: 'Oscuro', system: 'Sistema' };

  const changeTheme = (mode: ThemeMode) => {
    setThemeMode(mode);
    onThemeModeChange?.(mode);
    setThemeModalVisible(false);
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]} testID="account-settings-screen">
      <RNView style={[styles.topBar, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
        <RNView style={styles.logoGroup}>
          <RNView style={[styles.logoBadge, { backgroundColor: '#FFFFFF', borderColor: theme.border, borderWidth: 1 }]}>
            <Image
              source={require('../../../assets/images/creciendo-launcher.png')}
              style={{ width: 24, height: 24 }}
              resizeMode="contain"
              accessibilityLabel="Logo Creciendo"
            />
          </RNView>
          <Text colorRole="primary" style={styles.topBarTitle}>Configuración</Text>
        </RNView>
        <RNView style={[styles.guardianAvatarSmall, { backgroundColor: theme.actionSecondary, borderColor: theme.border }]}>
          <Feather name="user" size={18} color={theme.actionSecondaryText} />
        </RNView>
      </RNView>

      <ScrollView style={styles.scrollArea} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <RNView style={styles.heroProfileSection}>
          <RNView style={[styles.avatarBig, { backgroundColor: theme.actionSecondary, borderColor: theme.surface }]}>
            <MaterialCommunityIcons name="account" size={56} color={theme.actionSecondaryText} />
          </RNView>
          <Text colorRole="primary" style={styles.guardianNameText}>{guardianName || 'Tutor'}</Text>
          <Text colorRole="muted" style={styles.guardianEmailText}>{guardianEmail || 'Sesión autenticada'}</Text>
          <RNView style={[styles.verifiedBadge, { backgroundColor: theme.infoBackground }]}>
            <MaterialCommunityIcons name="check-decagram" size={16} color={theme.info} />
            <Text colorRole="action" variant="caption">Sesión verificada</Text>
          </RNView>
        </RNView>

        <Section title="CUENTA">
          <Row testID="settings-profile-row" label="Perfil del tutor" icon={<Ionicons name="person-outline" size={18} color={theme.info} />} />
          <Divider />
          <Row testID="settings-select-child-button" label="Espacio de cuidado" description={careSpaceName || 'Sin espacio seleccionado'} onPress={onOpenChildSelector} icon={<Feather name="home" size={18} color={theme.info} />} />
          <Divider />
          <Row testID="settings-security-row" label="Seguridad" icon={<Feather name="shield" size={18} color={theme.textSecondary} />} />
        </Section>

        <Section title="PERSONALIZACIÓN">
          <Row testID="settings-theme-selector" label="Selector de temas" description={themeLabels[themeMode]} onPress={() => setThemeModalVisible(true)} icon={<Feather name="sun" size={18} color={theme.attention} />} />
          <Divider />
          <Row testID="settings-notifications-row" label="Notificaciones" icon={<Feather name="bell" size={18} color={theme.info} />} />
        </Section>

        <Section title="GESTIÓN DE DATOS E INTELIGENCIA ARTIFICIAL">
          <Row
            testID="settings-ai-policy-row"
            label="Políticas y uso educativo de IA"
            description="Transparencia, fines pedagógicos y privacidad"
            onPress={() => setAiPolicyModalVisible(true)}
            icon={<MaterialCommunityIcons name="robot" size={18} color={theme.actionPrimary} />}
          />
          <Divider />
          <Row testID="settings-export-data-row" label="Exportar historial clínico" icon={<Feather name="download" size={18} color={theme.textSecondary} />} />
          <Divider />
          <Row testID="settings-privacy-row" label="Privacidad y Términos" icon={<Feather name="lock" size={18} color={theme.attention} />} />
        </Section>

        <Section title="SOPORTE">
          <Row testID="settings-help-center-row" label="Centro de ayuda" icon={<Feather name="help-circle" size={18} color={theme.info} />} />
          <Divider />
          <Row testID="settings-contact-support-row" label="Contactar soporte" icon={<Feather name="headphones" size={18} color={theme.textSecondary} />} />
        </Section>

        {onSignOut ? (
          <Pressable onPress={onSignOut} accessibilityRole="button" accessibilityLabel="Cerrar sesión" style={({ pressed }) => [styles.signOut, { backgroundColor: theme.errorBackground, borderColor: theme.border }, pressed && styles.rowPressed]} testID="settings-sign-out-button">
            <Feather name="log-out" size={18} color={theme.error} />
            <Text style={{ color: theme.error, fontWeight: '700' }}>Cerrar sesión</Text>
          </Pressable>
        ) : null}
        <Text colorRole="muted" variant="caption" style={styles.versionFooter}>Versión de la aplicación</Text>
      </ScrollView>

      <Modal visible={themeModalVisible} transparent animationType="fade" onRequestClose={() => setThemeModalVisible(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setThemeModalVisible(false)} accessibilityRole="button" accessibilityLabel="Cerrar selector de temas">
          <RNView style={[styles.modalContent, { backgroundColor: theme.surface }]}>
            <Text colorRole="primary" variant="titleMedium" style={styles.modalTitle}>Seleccionar tema</Text>
            {(['light', 'dark', 'system'] as const).map((mode) => (
              <Pressable key={mode} onPress={() => changeTheme(mode)} accessibilityRole="radio" accessibilityState={{ selected: themeMode === mode }} style={[styles.modalItem, { backgroundColor: theme.surfaceSubtle, borderColor: theme.border }, themeMode === mode && { borderColor: theme.actionPrimary, backgroundColor: theme.actionSecondary }]} testID={`theme-${mode}-option`}>
                <Text colorRole={themeMode === mode ? 'action' : 'primary'}>{themeLabels[mode]}</Text>
                {themeMode === mode ? <Feather name="check" size={18} color={theme.actionPrimary} /> : null}
              </Pressable>
            ))}
          </RNView>
        </Pressable>
      </Modal>

      {/* Modal de Políticas de IA */}
      <AIPolicyModal
        visible={aiPolicyModalVisible}
        onClose={() => setAiPolicyModalVisible(false)}
      />
    </SafeAreaView>
  );
};

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => {
  const theme = useCreciendoTheme();
  return <RNView style={styles.sectionGroup}><Text colorRole="muted" variant="caption" style={styles.sectionTitle}>{title}</Text><RNView style={[styles.menuCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>{children}</RNView></RNView>;
};

const Divider = () => <RNView style={styles.divider} />;

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  topBar: { height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, borderBottomWidth: 1 },
  logoGroup: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoBadge: { width: 32, height: 32, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  topBarTitle: { fontSize: 20, fontWeight: '800' },
  guardianAvatarSmall: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center', borderWidth: 1 },
  scrollArea: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 40, gap: 20 },
  heroProfileSection: { alignItems: 'center', gap: 6, paddingVertical: 12 },
  avatarBig: { width: 96, height: 96, borderRadius: 48, borderWidth: 3, justifyContent: 'center', alignItems: 'center' },
  guardianNameText: { fontSize: 22, fontWeight: '800' },
  guardianEmailText: { fontSize: 14 },
  verifiedBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, marginTop: 4 },
  sectionGroup: { gap: 8 },
  sectionTitle: { fontWeight: '800', letterSpacing: 0.8, paddingLeft: 4 },
  menuCard: { borderRadius: 20, borderWidth: 1, overflow: 'hidden' },
  row: { minHeight: 64, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, gap: 12 },
  rowPressed: { opacity: 0.72 },
  rowIcon: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  rowText: { flex: 1, gap: 2 },
  rowLabel: { fontSize: 15, fontWeight: '600' },
  divider: { height: 1, backgroundColor: 'transparent', marginLeft: 68 },
  signOut: { minHeight: 52, borderRadius: 18, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  versionFooter: { textAlign: 'center' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(15, 23, 42, 0.4)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  modalContent: { width: '100%', maxWidth: 320, borderRadius: 24, padding: 20, gap: 10 },
  modalTitle: { marginBottom: 8 },
  modalItem: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, borderRadius: 12, borderWidth: 1 },
});

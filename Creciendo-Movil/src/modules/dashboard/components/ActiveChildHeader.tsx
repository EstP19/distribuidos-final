import { Image, StyleSheet, TouchableOpacity, View as RNView } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Text, useCreciendoTheme, View } from '../../../ui';

export interface ActiveChildHeaderProps {
  childFirstName?: string;
  careSpaceName?: string;
  status?: 'empty' | 'active' | 'switching' | 'refreshing';
  isSwitching?: boolean;
  onOpenSelector?: () => void;
}

export const ActiveChildHeader: React.FC<ActiveChildHeaderProps> = ({
  childFirstName = 'Seleccionar Hijo/a',
  careSpaceName = 'Espacio de Cuidado',
  status,
  isSwitching = false,
  onOpenSelector,
}) => {
  const theme = useCreciendoTheme();
  const normalizedChildName = childFirstName.trim();
  const hasActiveChild = status !== 'empty' && normalizedChildName !== '' && normalizedChildName !== 'Seleccionar Hijo/a';
  const isBusy = isSwitching || status === 'switching' || status === 'refreshing';
  const visibleChildName = isBusy ? 'Cambiando perfil...' : hasActiveChild ? normalizedChildName : 'Sin selección';
  const safeCareSpaceName = careSpaceName.trim() || 'Espacio de Cuidado';
  const avatarInitials = hasActiveChild && !isBusy ? normalizedChildName.slice(0, 2).toUpperCase() : '—';
  const profileAccessibilityLabel = hasActiveChild
    ? `Perfil activo: ${normalizedChildName}, en ${safeCareSpaceName}. Cambiar perfil`
    : `Sin niño seleccionado. Espacio de Cuidado: ${safeCareSpaceName}. Abrir selector`;

  return (
    <View style={[styles.container, { backgroundColor: theme.surface, borderBottomColor: theme.border }]} testID="active-child-header">
      {/* Top App Bar with Logo & Guardian avatar */}
      <RNView style={styles.topRow}>
        <TouchableOpacity
          onPress={onOpenSelector}
          disabled={isBusy}
          style={styles.touchArea}
          accessibilityRole="button"
          accessibilityLabel={profileAccessibilityLabel}
          accessibilityHint={isBusy ? 'Espera a que termine el cambio de perfil' : undefined}
          accessibilityState={{ disabled: isBusy, busy: isBusy }}
          testID="active-child-header-button"
        >
          <RNView style={[styles.logoBadge, { backgroundColor: '#FFFFFF', borderColor: theme.border, borderWidth: 1 }]}>
            <Image
              source={require('../../../../assets/images/creciendo-launcher.png')}
              style={{ width: 28, height: 28 }}
              resizeMode="contain"
              accessibilityLabel="Logo Creciendo"
            />
          </RNView>

          <RNView style={styles.info}>
            <Text variant="caption" colorRole="muted" style={styles.careSpaceText}>
              {safeCareSpaceName}
            </Text>
            <RNView style={styles.nameRow}>
              <Text variant="bodyLarge" style={styles.childName}>
                {visibleChildName}
              </Text>
              <Feather name="chevron-down" size={16} color={theme.actionPrimary} />
            </RNView>
          </RNView>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onOpenSelector}
          disabled={isBusy}
          accessibilityRole="button"
          accessibilityLabel="Abrir selector de perfil"
          accessibilityHint={isBusy ? 'Espera a que termine el cambio de perfil' : undefined}
          accessibilityState={{ disabled: isBusy, busy: isBusy }}
          style={styles.guardianAvatarBtn}
          testID="active-child-header-avatar-button"
        >
          <RNView style={[styles.guardianAvatar, { backgroundColor: theme.actionSecondary, borderColor: theme.border }]}>
            <Text colorRole="action" style={styles.avatarText}>{avatarInitials || '—'}</Text>
          </RNView>
        </TouchableOpacity>
      </RNView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
  },
  touchArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  info: {
    flex: 1,
    justifyContent: 'center',
  },
  careSpaceText: {
    fontSize: 11,
    fontWeight: '600',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  childName: {
    fontWeight: '800',
    fontSize: 16,
  },
  guardianAvatarBtn: {
    width: 44,
    height: 44,
    padding: 3,
    marginLeft: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  guardianAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
  },
  avatarText: {
    fontWeight: '700',
    fontSize: 13,
  },
});

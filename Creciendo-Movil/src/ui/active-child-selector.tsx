import React, { useState } from 'react';
import { View, TouchableOpacity, StyleSheet, Platform, Modal, ScrollView } from 'react-native';
import { Child } from '../types';
import { useCreciendoTheme } from './semantic-theme';
import { Text } from './text';
import { createGlassShadow } from './shadows';

export interface ActiveChildSelectorProps {
  activeChild: Child | null;
  childrenList: Child[];
  onSelectChild: (child: Child) => void;
}

export const ActiveChildSelector: React.FC<ActiveChildSelectorProps> = ({
  activeChild,
  childrenList,
  onSelectChild,
}) => {
  const theme = useCreciendoTheme();
  const [isOpen, setIsOpen] = useState(false);

  if (!activeChild) {
    return (
      <View style={styles.container}>
        <Text variant="titleMedium">Creciendo</Text>
      </View>
    );
  }

  const calculateAge = (birthDateStr: string) => {
    const birth = new Date(birthDateStr);
    const now = new Date();
    const diffMonths = (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth());
    if (diffMonths < 1) {
      const days = Math.floor((now.getTime() - birth.getTime()) / (1000 * 60 * 60 * 24));
      return `${days} d`;
    }
    if (diffMonths < 24) return `${diffMonths} meses`;
    const years = Math.floor(diffMonths / 12);
    return `${years} años`;
  };

  const initial = activeChild.firstName.charAt(0).toUpperCase();

  const handleToggle = (e: any) => {
    if (Platform.OS === 'web') {
      (e?.target as any)?.blur?.();
    }
    setIsOpen(!isOpen);
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={handleToggle}
        style={[
          styles.selectorButton,
          {
            backgroundColor: theme.surface,
            borderColor: theme.glassBorder || theme.border,
            ...createGlassShadow(2, 8, 0.05),
          },
        ]}
      >
        <View
          style={[
            styles.avatarCircle,
            { backgroundColor: activeChild.avatarColor || theme.actionPrimary },
          ]}
        >
          <Text variant="caption" style={{ color: '#FFFFFF', fontWeight: '700' }}>
            {initial}
          </Text>
        </View>

        <View style={styles.nameBlock}>
          <Text variant="bodyMedium" style={{ fontWeight: '700' }} numberOfLines={1}>
            {activeChild.firstName} {activeChild.lastName}
          </Text>
          <Text variant="caption" colorRole="muted">
            {calculateAge(activeChild.birthDate)} • {activeChild.sex === 'female' ? 'Niña' : 'Niño'}
          </Text>
        </View>

        <Text variant="caption" style={{ marginLeft: 6, color: theme.actionPrimary, fontWeight: '700' }}>
          {isOpen ? '▲' : '▼'}
        </Text>
      </TouchableOpacity>

      {/* Modal Overlay para evitar recortes del header de navegación */}
      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setIsOpen(false)}
        >
          <View
            style={[
              styles.modalCard,
              {
                backgroundColor: theme.surface,
                borderColor: theme.glassBorder || theme.border,
                ...createGlassShadow(10, 24, 0.15),
              },
            ]}
          >
            <View style={styles.modalHeaderRow}>
              <Text variant="caption" colorRole="muted" style={styles.dropdownHeader}>
                CAMBIAR NIÑO ACTIVO
              </Text>
              <TouchableOpacity
                onPress={() => setIsOpen(false)}
                style={styles.closeBtn}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Text style={{ color: theme.textMuted, fontSize: 16, fontWeight: '700' }}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 320 }} bounces={false}>
              {childrenList.map((child) => {
                const isSelected = child.id === activeChild.id;
                return (
                  <TouchableOpacity
                    key={child.id}
                    onPress={(e: any) => {
                      if (Platform.OS === 'web') {
                        (e?.target as any)?.blur?.();
                      }
                      onSelectChild(child);
                      setIsOpen(false);
                    }}
                    style={[
                      styles.dropdownItem,
                      isSelected
                        ? {
                            backgroundColor: theme.surfaceSubtle,
                            borderColor: theme.actionPrimary,
                            borderWidth: 1,
                          }
                        : undefined,
                    ]}
                  >
                    <View
                      style={[
                        styles.avatarCircleSmall,
                        { backgroundColor: child.avatarColor || theme.actionPrimary },
                      ]}
                    >
                      <Text variant="caption" style={{ color: '#FFFFFF', fontWeight: '700' }}>
                        {child.firstName.charAt(0)}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text
                        variant="bodyMedium"
                        style={{
                          fontWeight: isSelected ? '700' : '500',
                          color: isSelected ? theme.actionPrimary : theme.textPrimary,
                        }}
                      >
                        {child.firstName} {child.lastName}
                      </Text>
                      <Text variant="caption" colorRole="muted">
                        {calculateAge(child.birthDate)} • {child.sex === 'female' ? 'Niña' : 'Niño'}
                      </Text>
                    </View>
                    {isSelected && (
                      <Text style={{ color: theme.actionPrimary, fontWeight: '700', marginLeft: 8 }}>
                        ✓
                      </Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    zIndex: 100,
  },
  selectorButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 9999,
    borderWidth: 1,
  },
  avatarCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  avatarCircleSmall: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  nameBlock: {
    maxWidth: 160,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingTop: 70,
    paddingHorizontal: 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 340,
    borderRadius: 20,
    borderWidth: 1,
    padding: 12,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  dropdownHeader: {
    fontWeight: '700',
    fontSize: 11,
    letterSpacing: 0.5,
  },
  closeBtn: {
    padding: 4,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 14,
    marginVertical: 3,
  },
});

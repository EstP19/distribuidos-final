import { AppAlert } from '@/ui/app-dialog-store';
import React, { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Svg, { Path, G, Rect, Circle, Polyline } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useCreciendoTheme } from '../../ui/semantic-theme';
import { ChildAvatar } from '../../modules/children/ChildAvatar';
import { StorageService } from '../../services/storage';
import {
  getActiveChildNotifications,
  ActiveNotificationItem,
} from '../../modules/reminders/notification-service';

export interface ChildItem {
  id: string;
  careSpaceId: string;
  name: string;
  birthDate: string;
  avatarLetter: string;
  avatarUrl?: string;
  ageFormatted: string;
  healthSubtitle?: string;
  themeColor?: string;
}

export interface GrowthMetricsPreview {
  latestDateLabel: string;
  weightKg?: number;
  heightCm?: number;
  headCm?: number;
  sparklinePoints?: number[];
}

export interface VaccinePreview {
  name: string;
  recommendedWindow: string;
  daysRemaining: number;
}

export interface CheckupPreview {
  title: string;
  dateLabel: string;
}

export type MilestoneDomain =
  | 'movement'
  | 'communication'
  | 'interaction'
  | 'exploration'
  | 'routines';

export interface MilestoneItem {
  id: string;
  domain: MilestoneDomain;
  text: string;
  achieved: boolean;
  achievedAt?: string;
  isCustom?: boolean;
}

export interface ExactHomeScreenProps {
  childrenList: ChildItem[];
  activeChildId: string;
  onSelectChild: (child: ChildItem) => void;
  growthMetrics?: GrowthMetricsPreview;
  growthStatusLabel?: string;
  nextVaccine?: VaccinePreview;
  nextCheckup?: CheckupPreview;
  milestones?: MilestoneItem[];
  onToggleMilestone?: (id: string, currentAchieved: boolean) => void | Promise<void>;
  onAddMilestone?: (milestone: { text: string; domain: MilestoneDomain }) => void | Promise<void>;
  onDeleteMilestone?: (id: string) => void | Promise<void>;
  onNavigateTab: (tab: 'vaccines' | 'growth' | 'checkups' | 'medications' | 'chat' | 'profile') => void;
  onAddChild?: () => void;
}

function useSafeInsets() {
  try {
    return useSafeAreaInsets();
  } catch {
    return { top: 0, bottom: 0, left: 0, right: 0 };
  }
}

// Icono Jeringa rotada -45°
function SyringeIcon({ size = 20, color = '#38BDF8' }: { size?: number; color?: string }) {
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <G transform="rotate(-45 12 12)">
        <Path d="M12 2.6v3.2" />
        <Path d="M9.6 5.8h4.8" />
        <Rect x="9" y="5.8" width="6" height="10.4" rx="1.4" />
        <Path d="M12 8.4h2.2M12 11h2.2" />
        <Path d="M12 16.2v3.4" />
        <Path d="M9.8 19.6h4.4" />
      </G>
    </Svg>
  );
}

// Icono Gráfica Crecimiento
function ChartLineIcon({ size = 20, color = '#38BDF8' }: { size?: number; color?: string }) {
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M4 3.5v16a1 1 0 0 0 1 1h15.5" />
      <Path d="M7.5 15.6 11 11l3 2.4 5.4-6.6" />
      <Circle cx="19.4" cy="6.8" r="1.5" fill={color} stroke="none" />
    </Svg>
  );
}

// Icono Estetoscopio Controles
function StethoscopeIcon({ size = 20, color = '#38BDF8' }: { size?: number; color?: string }) {
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <Circle cx="5.2" cy="2.9" r="0.9" fill={color} stroke="none" />
      <Circle cx="13.4" cy="2.9" r="0.9" fill={color} stroke="none" />
      <Path d="M5.2 3.4v5.2a4.1 4.1 0 0 0 8.2 0V3.4" />
      <Path d="M9.3 12.7v1.6a4.4 4.4 0 0 0 8.8 0v-1.1" />
      <Circle cx="18.1" cy="10.5" r="2.2" />
    </Svg>
  );
}

// Icono Estrella Desarrollo
function DevelopmentStarIcon({ size = 20, color = '#8A7A29' }: { size?: number; color?: string }) {
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M12 3.6 14.6 9l5.9.7-4.3 4.1 1.1 5.9-5.3-2.9-5.3 2.9 1.1-5.9L3.5 9.7 9.4 9z" />
    </Svg>
  );
}

// Icono Mano Movimiento
function HandMovementIcon({ size = 20, color = '#38BDF8' }: { size?: number; color?: string }) {
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M8.4 11V5.4a1.6 1.6 0 1 1 3.2 0V10" />
      <Path d="M11.6 10V4.4a1.6 1.6 0 1 1 3.2 0V10" />
      <Path d="M14.8 10.4V6.6a1.6 1.6 0 1 1 3.2 0v8.2a6 6 0 0 1-6 6h-.8a5.6 5.6 0 0 1-4.4-2.2L4 14.4a1.7 1.7 0 0 1 2.6-2.1l1.8 1.9" />
    </Svg>
  );
}

// Icono Burbuja Comunicación
function CommunicationChatIcon({ size = 20, color = '#38BDF8' }: { size?: number; color?: string }) {
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <Circle cx="12" cy="12" r="8.6" />
      <Path d="M12 11.2v5.4M12 7.9v.6" />
    </Svg>
  );
}

// Icono Silueta Interacción
function InteractionPeopleIcon({ size = 20, color = '#38BDF8' }: { size?: number; color?: string }) {
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <Circle cx="9" cy="8.2" r="3.3" />
      <Path d="M2.8 19.8a6.3 6.3 0 0 1 12.4 0" />
      <Path d="M16.2 5.4a3.3 3.3 0 0 1 0 6.2M17.4 14.2a5.4 5.4 0 0 1 3.8 5.6" />
    </Svg>
  );
}

export function ExactHomeScreen({
  childrenList = [],
  activeChildId,
  onSelectChild,
  growthMetrics,
  growthStatusLabel,
  nextVaccine,
  nextCheckup,
  milestones = [],
  onToggleMilestone,
  onAddMilestone,
  onDeleteMilestone,
  onNavigateTab,
  onAddChild,
}: ExactHomeScreenProps): React.JSX.Element {
  const theme = useCreciendoTheme();
  const insets = useSafeInsets();

  // Mode: 'home' | 'milestones'
  const [viewMode, setViewMode] = useState<'home' | 'milestones'>('home');
  const [showChildSwitcher, setShowChildSwitcher] = useState(false);
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [notificationItems, setActiveNotifications] = useState<ActiveNotificationItem[]>([]);
  const [notificationOwner, setNotificationOwner] = useState('');
  const [notificationsFailed, setNotificationsFailed] = useState(false);
  const [readNotificationIds, setReadNotificationIds] = useState<string[]>([]);
  const [showAddMilestoneModal, setShowAddMilestoneModal] = useState(false);
  const [newMilestoneText, setNewMilestoneText] = useState('');
  const [newMilestoneDomain, setNewMilestoneDomain] = useState<MilestoneDomain>('movement');

  // Active child
  const hasChildren = childrenList.length > 0;
  const activeChild = useMemo(() => {
    if (hasChildren) {
      return childrenList.find((c) => c.id === activeChildId) || childrenList[0];
    }
    return {
      id: '',
      careSpaceId: '',
      name: '',
      birthDate: '',
      avatarLetter: '+',
      ageFormatted: '',
    };
  }, [childrenList, activeChildId, hasChildren]);

  const notificationScope = `${activeChild.careSpaceId}/${activeChild.id}`;
  const activeNotifications = useMemo(() => notificationOwner === notificationScope ? notificationItems : [], [notificationOwner, notificationScope, notificationItems]);

  // Conteo de notificaciones no leídas
  const unreadCount = useMemo(() => {
    return activeNotifications.filter((n) => !readNotificationIds.includes(n.id)).length;
  }, [activeNotifications, readNotificationIds]);

  // Cargar notificaciones y estado de lectura para el menor actual
  useEffect(() => {
    let isMounted = true;
    const loadNotifs = async () => {
      if (activeChild.id) {
        const notifs = await getActiveChildNotifications(activeChild.id, activeChild.name);
        const readIds = (await StorageService.getItem<string[]>(`read_notifs_${activeChild.id}`)) || [];
        if (isMounted) {
          setNotificationOwner(notificationScope);
          setNotificationsFailed(false);
          setActiveNotifications(notifs);
          setReadNotificationIds(readIds);
        }
      } else {
        if (isMounted) {
          setActiveNotifications([]);
          setReadNotificationIds([]);
        }
      }
    };
    void loadNotifs().catch(() => {
      if (isMounted) {
        setNotificationOwner(notificationScope);
        setNotificationsFailed(true);
        setActiveNotifications([]);
        setReadNotificationIds([]);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [activeChild.id, activeChild.name, notificationScope, showNotificationsModal]);

  const handleMarkAllAsRead = async () => {
    if (!activeChild.id) return;
    const allIds = activeNotifications.map((n) => n.id);
    setReadNotificationIds(allIds);
    await StorageService.setItem(`read_notifs_${activeChild.id}`, allIds);
  };
  const brand900 = theme.brand900 || '#1F3E3F'; // Titulares, fondo de código
  const brand800 = theme.brand800 || '#2E5657'; // Encabezados de sección
  const brand700 = theme.brand700 || '#3F7172'; // Color primario · botones · wordmark
  const brand500 = theme.brand500 || '#69A6AF'; // Iconos, etiquetas de apoyo
  const brand400 = theme.brand400 || '#8FC7CB'; // Figuras del isotipo, ilustración
  const primaryBlue = brand700; // backwards-compatible alias
  const cardBg = theme.surface;
  const borderColor = theme.cardBorder;
  const textMuted = theme.textMuted;
  const inkText = theme.textPrimary;
  const stSoon = '#F59E0B';
  const stSoonBg = 'rgba(245, 158, 11, 0.12)';
  const stDone = '#10B981';

  // Safe Area padding
  const safeTopPadding = Math.max(insets.top > 0 ? insets.top + 6 : 16, 20);
  const safeBottomPadding = (insets.bottom || 16) + 24;

  // Formateo de fecha de nacimiento
  const birthFormatted = useMemo(() => {
    if (!activeChild.birthDate) return '';
    const parts = activeChild.birthDate.split('T')[0].split('-');
    if (parts.length === 3) {
      const year = parts[0];
      const monthIndex = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      const monthNames = [
        'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
        'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
      ];
      return `${day} de ${monthNames[monthIndex] || 'febrero'} de ${year}`;
    }
  }, [activeChild.birthDate]);

  // Hitos agrupados por dominio
  const milestonesByDomain = useMemo(() => ({
    movement: milestones.filter((m) => m.domain === 'movement'),
    communication: milestones.filter((m) => m.domain === 'communication'),
    interaction: milestones.filter((m) => m.domain === 'interaction'),
    exploration: milestones.filter((m) => m.domain === 'exploration'),
    routines: milestones.filter((m) => m.domain === 'routines'),
  }), [milestones]);

  const [milestoneBusy,setMilestoneBusy]=useState(false);
  const runMilestoneAction=async(action:()=>void|Promise<void>)=>{
    if(milestoneBusy)return;setMilestoneBusy(true);
    try{await action();}catch(error){AppAlert.alert('No se pudo guardar',error instanceof Error?error.message:'Reintenta con los mismos datos.');}
    finally{setMilestoneBusy(false);}
  };
  const handleSaveCustomMilestone = async () => {
    const text = newMilestoneText.trim();
    if (!text) return;
    await runMilestoneAction(async()=>{
      if(!onAddMilestone)throw Error('El guardado no está disponible.');
      await onAddMilestone({ text, domain: newMilestoneDomain });
      setNewMilestoneText('');setShowAddMilestoneModal(false);
    });
  };

  const renderMilestoneItem = (item: MilestoneItem) => (
    <View key={item.id} style={styles.milestoneRowWrap}>
      <Pressable
        style={styles.chkRowFlex}
        disabled={milestoneBusy}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: item.achieved, disabled: milestoneBusy }}
        onPress={() => { if(onToggleMilestone)void runMilestoneAction(()=>onToggleMilestone(item.id,item.achieved)); }}
      >
        <View
          style={[
            styles.chkBox,
            { borderColor: item.achieved ? stDone : brand500 },
            item.achieved && { backgroundColor: stDone },
          ]}
        >
          {item.achieved && (
            <Svg viewBox="0 0 24 24" width={16} height={16} fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <Path d="M5 12.4 9.6 17 19 7" />
            </Svg>
          )}
        </View>
        <Text style={[styles.chkT, { color: item.achieved ? inkText : textMuted, fontWeight: item.achieved ? '600' : '400' }]}>
          {item.text}
        </Text>
      </Pressable>

      {item.isCustom && onDeleteMilestone && (
        <Pressable
          testID={`btn-delete-milestone-${item.id}`}
          style={styles.btnDeleteMilestone}
            disabled={milestoneBusy}
            onPress={() => { void runMilestoneAction(()=>onDeleteMilestone(item.id)); }}
          hitSlop={8}
          accessibilityLabel="Eliminar hito personalizado"
        >
          <Feather name="trash-2" size={15} color="#EF4444" />
        </Pressable>
      )}
    </View>
  );

  // ====================================================
  // VISTA 3: SU DESARROLLO / HITOS (MILESTONES)
  // ====================================================
  if (viewMode === 'milestones') {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.appBar, { borderBottomColor: borderColor, paddingTop: safeTopPadding }]}>
          <Pressable
            testID="btn-back-milestones"
            style={styles.iconBtnGhost}
            onPress={() => setViewMode('home')}
            accessibilityLabel="Atrás"
          >
            <Svg viewBox="0 0 24 24" width={24} height={24} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <Path d="M15.5 5 8.5 12l7 7" stroke={brand700} />
            </Svg>
          </Pressable>
          <View style={styles.appBarTitleGroup}>
            <Text style={[styles.appBarTitle, { color: brand900 }]}>Su desarrollo</Text>
            <Text style={[styles.appBarSubtitle, { color: textMuted }]}>
              {activeChild.name} · {activeChild.ageFormatted}
            </Text>
          </View>
          <View style={styles.spacer} />
        </View>

        <ScrollView
          style={styles.scrollContent}
          contentContainerStyle={[styles.scrollInner, { paddingBottom: safeBottomPadding }]}
          showsVerticalScrollIndicator={false}
        >
          {/* Botón Agregar Hito Personalizado */}
          <Pressable
            testID="btn-open-add-milestone"
            style={[styles.btnAddMilestoneHeader, { backgroundColor: brand700 }]}
            onPress={() => setShowAddMilestoneModal(true)}
          >
            <Feather name="plus" size={17} color="#FFFFFF" />
            <Text style={styles.btnAddMilestoneHeaderText}>Agregar hito personalizado</Text>
          </Pressable>

          {/* Nota médica */}
          <View style={styles.legalNoteYellow}>
            <Text style={[styles.legalNoteYellowText, { color: textMuted }]}>
              Cada niño tiene su propio ritmo. Esta lista es orientativa y <Text style={{ fontWeight: '700', color: inkText }}>no es una herramienta de diagnóstico</Text>. Si algo te inquieta, coméntalo en el próximo control.
            </Text>
          </View>

          {/* Card 1: ✋ MOVIMIENTO */}
          <View style={[styles.card, { backgroundColor: cardBg, borderColor }]}>
            <View style={styles.cardHeaderRow}>
              <HandMovementIcon size={20} color={brand500} />
              <Text style={[styles.cardHeaderLabel, { color: brand800 }]}>Movimiento</Text>
            </View>
            {milestonesByDomain.movement.map(renderMilestoneItem)}
          </View>

          {/* Card 2: 💬 COMUNICACIÓN */}
          <View style={[styles.card, { backgroundColor: cardBg, borderColor }]}>
            <View style={styles.cardHeaderRow}>
              <CommunicationChatIcon size={20} color={brand500} />
              <Text style={[styles.cardHeaderLabel, { color: brand800 }]}>Comunicación</Text>
            </View>
            {milestonesByDomain.communication.map(renderMilestoneItem)}
          </View>

          {/* Card 3: 👥 INTERACCIÓN Y EMOCIONES */}
          <View style={[styles.card, { backgroundColor: cardBg, borderColor }]}>
            <View style={styles.cardHeaderRow}>
              <InteractionPeopleIcon size={20} color={brand500} />
              <Text style={[styles.cardHeaderLabel, { color: brand800 }]}>Interacción y Emociones</Text>
            </View>
            {milestonesByDomain.interaction.map(renderMilestoneItem)}
          </View>

          {/* Card 4: 🔍 EXPLORACIÓN Y JUEGO */}
          <View style={[styles.card, { backgroundColor: cardBg, borderColor }]}>
            <View style={styles.cardHeaderRow}>
              <Feather name="compass" size={19} color={brand500} />
              <Text style={[styles.cardHeaderLabel, { color: brand800 }]}>Exploración y Juego</Text>
            </View>
            {milestonesByDomain.exploration.map(renderMilestoneItem)}
          </View>

          {/* Card 5: 🥣 RUTINAS Y HÁBITOS */}
          <View style={[styles.card, { backgroundColor: cardBg, borderColor }]}>
            <View style={styles.cardHeaderRow}>
              <Feather name="clock" size={19} color={brand500} />
              <Text style={[styles.cardHeaderLabel, { color: brand800 }]}>Rutinas y Hábitos</Text>
            </View>
            {milestonesByDomain.routines.map(renderMilestoneItem)}
          </View>

          {/* Card informativa con próximo control */}
          <View style={[styles.cardFlatPrompt, { backgroundColor: cardBg, borderColor }]}>
            <StethoscopeIcon size={22} color={brand500} />
            <Text style={[styles.promptText, { color: textMuted }]}>
              ¿Tienes alguna inquietud sobre el desarrollo de {activeChild.name}? Anótala y llévala a su próximo control.
            </Text>
          </View>
        </ScrollView>

        {/* Modal para Agregar Hito Personalizado */}
        <Modal
          visible={showAddMilestoneModal}
          transparent
          animationType="slide"
          onRequestClose={() => setShowAddMilestoneModal(false)}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={styles.modalOverlay}
          >
            <Pressable style={styles.modalOverlay} onPress={() => setShowAddMilestoneModal(false)}>
              <Pressable
                style={[styles.modalSheet, { backgroundColor: cardBg, borderColor }]}
                onPress={(e) => e.stopPropagation()}
              >
                <View style={styles.modalHeaderRow}>
                  <Text style={[styles.modalTitle, { color: inkText }]}>Nuevo hito del desarrollo</Text>
                  <Pressable
                    testID="btn-close-add-milestone-modal"
                    onPress={() => setShowAddMilestoneModal(false)}
                    style={styles.iconBtnGhost}
                  >
                    <Feather name="x" size={20} color={textMuted} />
                  </Pressable>
                </View>

                <Text style={[styles.domainPickerLabel, { color: textMuted }]}>Área del desarrollo:</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: 4 }}>
                  {[
                    { id: 'movement', label: 'Movimiento' },
                    { id: 'communication', label: 'Comunicación' },
                    { id: 'interaction', label: 'Interacción' },
                    { id: 'exploration', label: 'Exploración' },
                    { id: 'routines', label: 'Rutinas' },
                  ].map((opt) => {
                    const isSel = newMilestoneDomain === opt.id;
                    return (
                      <Pressable
                        key={opt.id}
                        testID={`domain-chip-${opt.id}`}
                        style={[
                          styles.domainChip,
                          {
                            backgroundColor: isSel ? brand700 : theme.inputBackground,
                            borderColor: isSel ? brand700 : borderColor,
                          },
                        ]}
                        onPress={() => setNewMilestoneDomain(opt.id as MilestoneDomain)}
                      >
                        <Text style={[styles.domainChipText, { color: isSel ? '#FFFFFF' : inkText, fontWeight: isSel ? '700' : '500' }]}>
                          {opt.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>

                <Text style={[styles.domainPickerLabel, { color: textMuted, marginTop: 12 }]}>Descripción del hito:</Text>
                <View style={[styles.milestoneInputBox, { backgroundColor: theme.inputBackground, borderColor }]}>
                  <TextInput
                    testID="input-new-milestone-text"
                    style={[styles.milestoneTextInput, { color: inkText }]}
                    value={newMilestoneText}
                    onChangeText={setNewMilestoneText}
                    placeholder="Ej. Da palmadas cuando escucha música..."
                    placeholderTextColor={textMuted}
                    autoCapitalize="sentences"
                    returnKeyType="done"
                    onSubmitEditing={handleSaveCustomMilestone}
                  />
                </View>

                <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
                  <Pressable
                    style={[styles.btnCancelMilestone, { borderColor }]}
                    onPress={() => setShowAddMilestoneModal(false)}
                  >
                    <Text style={[styles.btnCancelMilestoneText, { color: inkText }]}>Cancelar</Text>
                  </Pressable>
                  <Pressable
                    testID="btn-submit-new-milestone"
                    style={[styles.btnSaveMilestone, { backgroundColor: brand700, opacity: newMilestoneText.trim() ? 1 : 0.5 }]}
                    onPress={handleSaveCustomMilestone}
                    disabled={milestoneBusy||!newMilestoneText.trim()}
                  >
                    <Text style={styles.btnSaveMilestoneText}>Guardar hito</Text>
                  </Pressable>
                </View>
              </Pressable>
            </Pressable>
          </KeyboardAvoidingView>
        </Modal>
      </View>
    );
  }

  // ====================================================
  // VISTA 1: INICIO (HOME PRINCIPAL)
  // ====================================================
  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* AppBar con Safe Area y Selector de Hijos */}
      <View style={[styles.appBar, { borderBottomColor: borderColor, paddingTop: safeTopPadding }]}>
        {hasChildren ? (
          <Pressable
            testID="btn-open-switcher"
            style={styles.switcherButton}
            onPress={() => setShowChildSwitcher(true)}
          >
            <ChildAvatar childId={activeChild.id} careSpaceId={activeChild.careSpaceId} reference={activeChild.avatarUrl} style={styles.avatarSmImage} fallback={(
              <View style={[styles.avatarSm, { backgroundColor: activeChild.themeColor || brand700 }]}>
                <Text style={styles.avatarSmText}>{activeChild.avatarLetter || activeChild.name[0]}</Text>
              </View>
            )} />
            <Text style={[styles.switcherName, { color: inkText }]}>{activeChild.name}</Text>
            <Svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke={inkText} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ transform: [{ rotate: '90deg' }] }}>
              <Path d="M9 5l7 7-7 7" />
            </Svg>
          </Pressable>
        ) : (
          <View style={styles.switcherButton}>
            <View style={[styles.avatarSm, { backgroundColor: brand700 }]}>
              <Feather name="heart" size={16} color="#FFFFFF" />
            </View>
            <Text style={[styles.switcherName, { color: inkText }]}>Creciendo</Text>
          </View>
        )}

        <View style={styles.spacer} />

        <Pressable
          testID="btn-reminders"
          style={[styles.iconBtn, { borderColor }]}
          onPress={() => setShowNotificationsModal(true)}
          accessibilityLabel="Notificaciones del sistema"
        >
          <Svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke={inkText} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <Path d="M18.2 15.6V10a6.2 6.2 0 1 0-12.4 0v5.6L4.2 18.2h15.6z" />
            <Path d="M9.9 21h4.2" />
          </Svg>
          {unreadCount > 0 && (
            <View style={styles.notificationBadge} testID="badge-unread-count">
              <Text style={styles.notificationBadgeText}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </Text>
            </View>
          )}
        </Pressable>
      </View>

      <ScrollView
        style={styles.scrollContent}
        contentContainerStyle={[styles.scrollInner, { paddingBottom: safeBottomPadding }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Card Hero: Perfil del menor o bienvenida */}
        {hasChildren ? (
          <View style={[styles.cardHero, { backgroundColor: cardBg, borderColor }]}>
            <ChildAvatar childId={activeChild.id} careSpaceId={activeChild.careSpaceId} reference={activeChild.avatarUrl} style={styles.avatarLgImage} fallback={(
              <View style={[styles.avatarLg, { backgroundColor: activeChild.themeColor || brand700 }]}>
                <Text style={styles.avatarLgText}>{activeChild.avatarLetter || activeChild.name[0]}</Text>
              </View>
            )} />
            <View style={styles.heroTextCol}>
              <Text style={[styles.heroName, { color: brand900 }]}>{activeChild.name}</Text>
              <Text style={[styles.heroAge, { color: brand700 }]}>{activeChild.ageFormatted}</Text>
              {birthFormatted ? (
                <Text style={[styles.heroBirth, { color: textMuted }]}>Nació el {birthFormatted}</Text>
              ) : null}
            </View>
          </View>
        ) : (
          <View style={[styles.cardHero, { backgroundColor: cardBg, borderColor, paddingVertical: 18 }]}>
            <View style={[styles.avatarLg, { backgroundColor: 'rgba(105, 166, 175, 0.18)' }]}>
              <Feather name="user-plus" size={26} color={brand700} />
            </View>
            <View style={styles.heroTextCol}>
              <Text style={[styles.heroName, { color: brand900, fontSize: 18 }]}>¡Bienvenido a Creciendo!</Text>
              <Text style={[styles.heroBirth, { color: textMuted, marginTop: 2 }]}>
                Aún no has registrado a tus hijos. Agrega el perfil de tu bebé para ver sus vacunas, crecimiento y controles.
              </Text>
              <Pressable
                testID="btn-home-add-child"
                style={[styles.btnSecSm, { backgroundColor: theme.inputBackground, marginTop: 8, alignSelf: 'flex-start' }]}
                onPress={() => {
                  if (onAddChild) onAddChild();
                  else onNavigateTab('profile');
                }}
              >
                <Text style={[styles.btnSecSmText, { color: brand700 }]}>+ Registrar hijo</Text>
              </Pressable>
            </View>
          </View>
        )}

        {/* Card: Próxima Vacuna */}
        <View style={[styles.card, { borderColor: stSoon, borderWidth: 1.5, backgroundColor: cardBg }]}>
          <View style={styles.cardHeaderRow}>
            <SyringeIcon size={20} color={stSoon} />
            <Text style={[styles.cardHeaderLabel, { color: stSoon }]}>Próxima vacuna</Text>
            <View style={styles.spacer} />
            <View style={[styles.pillSoon, { backgroundColor: stSoonBg }]}>
              <View style={[styles.dotSoon, { backgroundColor: stSoon }]} />
              <Text style={[styles.pillSoonText, { color: stSoon }]}>
                {nextVaccine
                  ? nextVaccine.daysRemaining === 0
                    ? 'Pendiente / Hoy'
                    : nextVaccine.daysRemaining === 1
                    ? 'Mañana'
                    : `En ${nextVaccine.daysRemaining} días`
                  : hasChildren
                  ? 'Al día'
                  : '0 vacunas'}
              </Text>
            </View>
          </View>

          <Text style={[styles.cardMidTitle, { color: inkText }]}>
            {nextVaccine ? nextVaccine.name : hasChildren ? 'Todas al día' : 'Sin vacunas pendientes'}
          </Text>
          <Text style={[styles.cardSubText, { color: textMuted }]}>
            {nextVaccine ? nextVaccine.recommendedWindow : hasChildren ? 'Todas las vacunas de su edad aplicadas' : 'Registra a tu bebé para calcular vacunas'}
          </Text>

          <Pressable
            testID="btn-go-vaccines"
            style={[styles.btnSecSm, { backgroundColor: theme.inputBackground }]}
            onPress={() => onNavigateTab('vaccines')}
          >
            <Text style={[styles.btnSecSmText, { color: inkText }]}>Ver calendario</Text>
          </Pressable>
        </View>

        {/* Card: Crecimiento */}
        <View style={[styles.card, { backgroundColor: cardBg, borderColor }]}>
          <View style={styles.cardHeaderRow}>
            <ChartLineIcon size={20} color={brand500} />
            <Text style={[styles.cardHeaderLabel, { color: brand800 }]}>Crecimiento</Text>
            <View style={styles.spacer} />
            <Text style={[styles.subDate, { color: textMuted }]}>
              {growthMetrics?.latestDateLabel || growthStatusLabel || (hasChildren ? 'Sin registros' : '0 registros')}
            </Text>
          </View>

          <View style={styles.growthBoardRow}>
            <View style={styles.miniboard}>
              <View style={styles.metricItem}>
                <Text style={[styles.metricValue, { color: inkText }]}>
                  {growthMetrics?.weightKg ? growthMetrics.weightKg.toString().replace('.', ',') : Platform.OS === 'web' ? '—' : '0'}
                </Text>
                <Text style={[styles.metricUnit, { color: textMuted }]}>kg</Text>
              </View>

              <View style={styles.metricItem}>
                <Text style={[styles.metricValue, { color: inkText }]}>
                  {growthMetrics?.heightCm ? growthMetrics.heightCm.toString().replace('.', ',') : Platform.OS === 'web' ? '—' : '0'}
                </Text>
                <Text style={[styles.metricUnit, { color: textMuted }]}>cm talla</Text>
              </View>

              <View style={styles.metricItem}>
                <Text style={[styles.metricValue, { color: inkText }]}>
                  {growthMetrics?.headCm ? growthMetrics.headCm.toString().replace('.', ',') : Platform.OS === 'web' ? '—' : '0'}
                </Text>
                <Text style={[styles.metricUnit, { color: textMuted }]}>cm cefálico</Text>
              </View>
            </View>

            {/* Sparkline SVG */}
            {Platform.OS !== 'web' && <View style={styles.sparklineBox}>
              <Svg viewBox="0 0 90 30" width={80} height={28}>
                <Polyline
                  points="4,24 31,16 58,10 86,6"
                  fill="none"
                  stroke={brand500}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <Circle cx="86" cy="6" r="3.2" fill={brand700} stroke={cardBg} strokeWidth="1.6" />
              </Svg>
            </View>}
          </View>

          <Pressable
            testID="btn-go-growth"
            style={[styles.btnSecSm, { backgroundColor: theme.inputBackground }]}
            onPress={() => onNavigateTab('growth')}
          >
            <Text style={[styles.btnSecSmText, { color: inkText }]}>Ver crecimiento</Text>
          </Pressable>
        </View>

        {/* Rows de Navegación Rápida */}
        <View style={[styles.rowsContainer, { backgroundColor: cardBg, borderColor }]}>
          {/* Fila 1: Próximo Control */}
          <Pressable
            testID="row-go-checkups"
            style={[styles.rowItem, { borderBottomColor: borderColor, borderBottomWidth: 1 }]}
            onPress={() => onNavigateTab('checkups')}
          >
            <View style={[styles.iconBox, { backgroundColor: theme.inputBackground }]}>
              <StethoscopeIcon size={20} color={brand500} />
            </View>
            <View style={styles.rowTextCol}>
              <Text style={[styles.rowTitle, { color: inkText }]}>Próximo control</Text>
              <Text style={[styles.rowSub, { color: textMuted }]}>
                {nextCheckup ? `${nextCheckup.title} · ${nextCheckup.dateLabel}` : hasChildren ? 'Sin controles agendados' : '0 controles registrados'}
              </Text>
            </View>
            <Feather name="chevron-right" size={18} color={textMuted} />
          </Pressable>

          {/* Fila 2: Su desarrollo (Hitos) */}
          <Pressable
            testID="row-go-milestones"
            style={[styles.rowItem, { borderBottomColor: borderColor, borderBottomWidth: 1 }]}
            onPress={() => setViewMode('milestones')}
          >
            <View style={[styles.iconBox, { backgroundColor: '#F7F4E4' }]}>
              <DevelopmentStarIcon size={20} color="#8A7A29" />
            </View>
            <View style={styles.rowTextCol}>
              <Text style={[styles.rowTitle, { color: inkText }]}>Su desarrollo</Text>
              <Text style={[styles.rowSub, { color: textMuted }]}>
                {hasChildren ? `${milestones.filter((m) => m.achieved).length} de ${milestones.length} hitos completados` : '0 hitos registrados'}
              </Text>
            </View>
            <Feather name="chevron-right" size={18} color={textMuted} />
          </Pressable>

          {/* Fila 3: Medicación (oculta temporalmente para evitar fallos) */}

          {/* Fila 4: Chat Pediátrico IA */}
          <Pressable
            testID="row-go-chat"
            style={styles.rowItem}
            onPress={() => onNavigateTab('chat')}
          >
            <View style={[styles.iconBox, { backgroundColor: 'rgba(139, 92, 246, 0.12)' }]}>
              <Feather name="message-circle" size={20} color="#8B5CF6" />
            </View>
            <View style={styles.rowTextCol}>
              <Text style={[styles.rowTitle, { color: inkText }]}>Chat Pediátrico IA</Text>
              <Text style={[styles.rowSub, { color: textMuted }]}>Consultas y orientación médica 24/7</Text>
            </View>
            <Feather name="chevron-right" size={18} color={textMuted} />
          </Pressable>
        </View>

        {/* Nota legal médica */}
        <Text style={[styles.legalNote, { color: textMuted }]}>
          La información de Creciendo tiene fines educativos y de acompañamiento y no reemplaza la valoración de un profesional de la salud.
        </Text>
      </ScrollView>

      {/* ==================================================== */}
      {/* VISTA 2: CAMBIAR HIJO (BOTTOM SHEET MODAL)            */}
      {/* ==================================================== */}
      <Modal
        visible={showChildSwitcher}
        transparent
        animationType="slide"
        onRequestClose={() => setShowChildSwitcher(false)}
      >
        <Pressable
          style={styles.switcherBackdrop}
          onPress={() => setShowChildSwitcher(false)}
        >
          <View style={[styles.switcherSheet, { backgroundColor: cardBg, borderColor }]}>
            {/* Píldora de arrastre */}
            <View style={[styles.dragPill, { backgroundColor: borderColor }]} />

            <Text style={[styles.switcherTitle, { color: inkText }]}>Mis hijos</Text>

            <View style={[styles.rowsContainer, { backgroundColor: theme.inputBackground, borderColor }]}>
              {childrenList.map((child, idx) => {
                const isSelected = child.id === activeChild.id;
                return (
                  <Pressable
                    key={child.id || idx}
                    testID={`switch-child-${child.id}`}
                    style={[
                      styles.childRowItem,
                      isSelected && { backgroundColor: 'rgba(63, 113, 114, 0.12)' },
                      idx < childrenList.length - 1 && { borderBottomColor: borderColor, borderBottomWidth: 1 },
                    ]}
                    onPress={() => {
                      onSelectChild(child);
                      setShowChildSwitcher(false);
                    }}
                  >
                    <ChildAvatar childId={child.id} careSpaceId={child.careSpaceId} reference={child.avatarUrl} style={styles.avatarSmImage} fallback={(
                      <View style={[styles.avatarSm, { backgroundColor: child.themeColor || brand700 }]}>
                        <Text style={styles.avatarSmText}>{child.avatarLetter || child.name[0]}</Text>
                      </View>
                    )} />

                    <View style={styles.rowTextCol}>
                      <Text style={[styles.childNameText, { color: inkText }]}>{child.name}</Text>
                      <Text style={[styles.childSubText, { color: textMuted }]}>
                        {child.ageFormatted} {child.healthSubtitle ? `· ${child.healthSubtitle}` : ''}
                      </Text>
                    </View>

                    {isSelected ? (
                      <Feather name="check" size={20} color={brand700} />
                    ) : (
                      <Feather name="chevron-right" size={18} color={textMuted} />
                    )}
                  </Pressable>
                );
              })}
            </View>

            {/* Botón Agregar otro hijo */}
            <Pressable
              testID="btn-add-child-modal"
              style={[styles.btnAddChild, { borderColor }]}
              onPress={() => {
                setShowChildSwitcher(false);
                if (onAddChild) onAddChild();
                else AppAlert.alert('Agregar hijo', 'Función para registrar un nuevo menor en tu espacio familiar.');
              }}
            >
              <Svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke={inkText} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <Path d="M12 5.2v13.6M5.2 12h13.6" />
              </Svg>
              <Text style={[styles.btnAddChildText, { color: inkText }]}>Agregar otro hijo</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>

      {/* Modal: Notificaciones del Sistema */}
      <Modal
        visible={showNotificationsModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowNotificationsModal(false)}
      >
        <Pressable style={styles.switcherBackdrop} onPress={() => setShowNotificationsModal(false)}>
          <View
            style={[styles.switcherSheet, { backgroundColor: cardBg, borderColor }]}
            onStartShouldSetResponder={() => true}
          >
            <View style={[styles.dragPill, { backgroundColor: borderColor }]} />

            <View style={styles.notifModalHeader}>
              <View style={styles.notifModalHeaderLeft}>
                <View style={[styles.notifIconCircle, { backgroundColor: 'rgba(56, 189, 248, 0.12)' }]}>
                  <Feather name="bell" size={20} color={brand700} />
                </View>
                <Text style={[styles.switcherTitle, { color: brand900, marginBottom: 0 }]}>
                  Notificaciones
                </Text>
              </View>
              <Pressable
                testID="btn-close-notif-modal"
                onPress={() => setShowNotificationsModal(false)}
                hitSlop={8}
                style={styles.notifCloseBtn}
              >
                <Feather name="x" size={20} color={textMuted} />
              </Pressable>
            </View>

            {/* Listado de Recordatorios Activos con botón Leer todas */}
            <View style={styles.notifBarRow}>
              <Text style={[styles.notifSectionTitle, { color: brand800 }]}>
                Alertas del menor
              </Text>
              {unreadCount > 0 && (
                <Pressable
                  testID="btn-mark-all-read"
                  style={[styles.btnMarkRead, { backgroundColor: brand500 + '20' }]}
                  onPress={handleMarkAllAsRead}
                >
                  <Feather name="check" size={13} color={brand700} />
                  <Text style={[styles.btnMarkReadText, { color: brand700 }]}>Leer todas</Text>
                </Pressable>
              )}
            </View>

            <ScrollView style={{ maxHeight: 300 }} showsVerticalScrollIndicator={false}>
              {activeNotifications.length > 0 ? (
                activeNotifications.map((item) => {
                  const isRead = readNotificationIds.includes(item.id);
                  return (
                    <View
                      key={item.id}
                      style={[
                        styles.notifCardItem,
                        {
                          borderColor: isRead ? borderColor : brand500,
                          backgroundColor: isRead ? (theme.surfaceSubtle || '#F8FAFC') : (theme.cardBackground || '#FFFFFF'),
                          opacity: isRead ? 0.75 : 1,
                        },
                      ]}
                    >
                      <View style={styles.notifCardIconWrap}>
                        {item.type === 'checkup' && <Feather name="calendar" size={17} color={brand700} />}
                        {item.type === 'vaccine' && <Feather name="shield" size={17} color="#F59E0B" />}
                        {item.type === 'growth' && <Feather name="trending-up" size={17} color="#10B981" />}
                        {item.type === 'system' && <Feather name="bell" size={17} color={brand500} />}
                      </View>
                      <View style={styles.notifCardContent}>
                        <View style={styles.notifCardTopRow}>
                          <Text style={[styles.notifCardTitle, { color: inkText }]}>{item.title}</Text>
                          <View style={[styles.notifBadgePill, { backgroundColor: brand500 + '20' }]}>
                            <Text style={[styles.notifBadgeText, { color: brand700 }]}>{item.badge}</Text>
                          </View>
                        </View>
                        <Text style={[styles.notifCardBody, { color: textMuted }]}>{item.body}</Text>
                      </View>
                    </View>
                  );
                })
              ) : (
                <View style={styles.notifEmptyBox}>
                  <Text style={[styles.childSubText, { color: textMuted }]}>
                    {notificationOwner === notificationScope && notificationsFailed ? 'No se pudieron consultar los avisos del teléfono. Vuelve a abrir esta sección para reintentar.' : 'No hay avisos programados para este niño en este dispositivo.'}
                  </Text>
                </View>
              )}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  appBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  appBarTitleGroup: {
    gap: 2,
  },
  appBarTitle: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  appBarSubtitle: {
    fontSize: 13,
    fontWeight: '500',
  },
  spacer: {
    flex: 1,
  },
  switcherButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatarSm: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarSmImage: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: '#38BDF8',
  },
  avatarSmText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  switcherName: {
    fontSize: 16,
    fontWeight: '800',
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnGhost: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  scrollContent: {
    flex: 1,
  },
  scrollInner: {
    padding: 16,
    gap: 12,
  },
  cardHero: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    gap: 14,
  },
  avatarLg: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLgImage: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: '#38BDF8',
  },
  avatarLgText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
  },
  heroTextCol: {
    flex: 1,
    gap: 2,
  },
  heroName: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  heroAge: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  heroBirth: {
    fontSize: 12,
    marginTop: 1,
  },
  card: {
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    gap: 6,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  cardHeaderLabel: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  pillSoon: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    gap: 4,
  },
  dotSoon: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  pillSoonText: {
    fontSize: 11,
    fontWeight: '700',
  },
  cardMidTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  cardSubText: {
    fontSize: 13,
    lineHeight: 18,
  },
  btnSecSm: {
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  btnSecSmText: {
    fontSize: 13,
    fontWeight: '700',
  },
  subDate: {
    fontSize: 12,
    fontWeight: '600',
  },
  growthBoardRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
    marginVertical: 4,
  },
  miniboard: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metricItem: {
    gap: 2,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  metricUnit: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  sparklineBox: {
    paddingBottom: 2,
  },
  rowsContainer: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  rowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    paddingHorizontal: 14,
    gap: 12,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTextCol: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  rowSub: {
    fontSize: 12,
  },
  legalNote: {
    fontSize: 11.5,
    lineHeight: 16,
    textAlign: 'center',
    paddingHorizontal: 8,
    marginTop: 4,
  },
  legalNoteYellow: {
    padding: 12,
    borderRadius: 12,
    borderLeftWidth: 3.5,
    borderLeftColor: '#F59E0B',
    backgroundColor: 'rgba(245, 158, 11, 0.08)',
  },
  legalNoteYellowText: {
    fontSize: 12,
    lineHeight: 17,
  },
  chkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  chkBox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#69A6AF', // --brand-500: borde claramente visible con contraste en fondo blanco
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chkT: {
    fontSize: 14,
    flex: 1,
  },
  cardFlatPrompt: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 13,
    borderRadius: 14,
    borderWidth: 1,
    gap: 11,
  },
  promptText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
  },
  switcherBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(23, 40, 42, 0.42)',
    justifyContent: 'flex-end',
  },
  switcherSheet: {
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 32,
    gap: 12,
  },
  dragPill: {
    width: 38,
    height: 4,
    borderRadius: 999,
    alignSelf: 'center',
    marginBottom: 6,
  },
  switcherTitle: {
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 2,
  },
  childRowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    gap: 12,
  },
  childNameText: {
    fontSize: 15,
    fontWeight: '700',
  },
  childSubText: {
    fontSize: 12,
  },
  btnAddChild: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    gap: 8,
    marginTop: 4,
  },
  btnAddChildText: {
    fontSize: 14,
    fontWeight: '700',
  },
  btnAddMilestoneHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 44,
    borderRadius: 12,
    gap: 8,
    marginBottom: 4,
  },
  btnAddMilestoneHeaderText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  milestoneRowWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  chkRowFlex: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  btnDeleteMilestone: {
    padding: 6,
    borderRadius: 6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(23, 40, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: Platform.OS === 'ios' ? 36 : 24,
    gap: 8,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    marginBottom: 4,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  domainPickerLabel: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  domainChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  domainChipText: {
    fontSize: 12.5,
  },
  milestoneInputBox: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    height: 46,
    justifyContent: 'center',
  },
  milestoneTextInput: {
    fontSize: 14,
  },
  btnCancelMilestone: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  btnCancelMilestoneText: {
    fontSize: 14,
    fontWeight: '600',
  },
  btnSaveMilestone: {
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flex: 2,
  },
  btnSaveMilestoneText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  notificationDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  notifModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 4,
  },
  notifModalHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  notifIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifCloseBtn: {
    padding: 6,
    borderRadius: 8,
  },
  notificationBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#EF4444',
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  notificationBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    lineHeight: 12,
    textAlign: 'center',
  },
  notifBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
    marginBottom: 6,
  },
  btnMarkRead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  btnMarkReadText: {
    fontSize: 12,
    fontWeight: '700',
  },
  notifSectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  notifCardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    gap: 10,
    marginBottom: 8,
  },
  notifCardIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  notifCardContent: {
    flex: 1,
    gap: 3,
  },
  notifCardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  notifCardTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    flex: 1,
  },
  notifBadgePill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  notifBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  notifCardBody: {
    fontSize: 12,
    lineHeight: 16,
  },
  notifEmptyBox: {
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

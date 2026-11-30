import { DialogAwareModal } from '@/ui/app-dialog';
import { AppAlert } from '@/ui/app-dialog-store';
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Switch,
  ActivityIndicator,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import Svg, { Path, Rect, Circle } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useCreciendoTheme } from '../../ui/semantic-theme';
import { useModeContext, Mode } from '../../providers/mode-provider';
import { ChildAvatar } from '../../modules/children/ChildAvatar';
import { getActiveChildNotifications, type ActiveNotificationItem } from '../../modules/reminders/notification-service';
import { appVersionLabel } from '../../modules/platform/app-version';
import { exportAllUserDataAsJson } from '../../modules/privacy/export-data-service';
import { AIConsentService } from '../../services/ai-consent-service';

export interface ChildProfileData {
  id: string;
  careSpaceId?: string;
  name: string;
  birthDate: string;
  gender: 'male' | 'female';
  bloodType?: string;
  avatarLetter: string;
  avatarUrl?: string;
  ageFormatted: string;
  birthWeightKg?: number;
  birthHeightCm?: number;
  birthHeadCm?: number;
  allergies?: string;
  history?: string;
  themeColor?: string;
}

export interface UserAccountData {
  name: string;
  email: string;
  country: string;
  remindersCount?: number;
}

export interface ExactProfileScreenProps {
  userAccount?: UserAccountData;
  childrenList: ChildProfileData[];
  activeChildId?: string;
  onAddChild?: () => void;
  onSaveChildProfile?: (childId: string, updates: Partial<ChildProfileData> & { newAvatarUri?: string; silent?: boolean }) => Promise<void> | void;
  onDeleteChild?: (childId: string) => Promise<void>;
  onSignOut?: () => void;
  onExportData?: () => void;
  onDeleteAccount?: () => Promise<void>;
}

function useSafeInsets() {
  try {
    return useSafeAreaInsets();
  } catch {
    return { top: 0, bottom: 0, left: 0, right: 0 };
  }
}

// Icono Usuario
function UserSvgIcon({ size = 20, color = '#38BDF8' }: { size?: number; color?: string }) {
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <Circle cx="12" cy="8" r="3.6" />
      <Path d="M4.6 20.4a7.4 7.4 0 0 1 14.8 0" />
    </Svg>
  );
}

// Icono Campana
function BellSvgIcon({ size = 20, color = '#38BDF8' }: { size?: number; color?: string }) {
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M18.2 15.6V10a6.2 6.2 0 1 0-12.4 0v5.6L4.2 18.2h15.6z" />
      <Path d="M9.9 21h4.2" />
    </Svg>
  );
}

// Icono Candado / Privacidad
function LockSvgIcon({ size = 20, color = '#38BDF8' }: { size?: number; color?: string }) {
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <Rect x="4.6" y="10.2" width="14.8" height="10.4" rx="2.2" />
      <Path d="M8.1 10.2V7.4a3.9 3.9 0 0 1 7.8 0v2.8" />
    </Svg>
  );
}

// Icono Info
function InfoSvgIcon({ size = 20, color = '#38BDF8' }: { size?: number; color?: string }) {
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <Circle cx="12" cy="12" r="8.6" />
      <Path d="M12 11.2v5.4M12 7.9v.6" />
    </Svg>
  );
}

// Icono Documento
function DocSvgIcon({ size = 20, color = '#38BDF8' }: { size?: number; color?: string }) {
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M13.6 3.2H6.9a1.6 1.6 0 0 0-1.6 1.6v14.4a1.6 1.6 0 0 0 1.6 1.6h10.2a1.6 1.6 0 0 0 1.6-1.6V8.2z" />
      <Path d="M13.6 3.2v5h5.1" />
      <Path d="M8.6 13h6.8M8.6 16.4h4.4" />
    </Svg>
  );
}

// Icono Escudo
function ShieldCheckSvgIcon({ size = 20, color = '#10B981' }: { size?: number; color?: string }) {
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M12 3 19.4 6v6.1c0 4.5-3 7.8-7.4 9.4-4.4-1.6-7.4-4.9-7.4-9.4V6z" />
      <Path d="M9.2 12.1l2 2 3.6-3.8" />
    </Svg>
  );
}

// Icono Basurero
function TrashSvgIcon({ size = 20, color = '#EF4444' }: { size?: number; color?: string }) {
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M4.4 6.4h15.2M9.6 6.4V3.9h4.8v2.5M6.6 6.4l.9 13.1h9l.9-13.1" />
    </Svg>
  );
}

// Helpers para parsear listas de alergias y antecedentes
export function parseItemList(text?: string): string[] {
  if (!text) return [];
  const trimmed = text.trim();
  if (
    !trimmed ||
    trimmed.toLowerCase() === 'ninguna registrada' ||
    trimmed.toLowerCase() === 'ninguno registrado' ||
    trimmed.toLowerCase() === 'ninguna' ||
    trimmed.toLowerCase() === 'ninguno' ||
    trimmed.toLowerCase() === 'sin antecedentes' ||
    trimmed.toLowerCase() === 'sin alergias'
  ) {
    return [];
  }
  return trimmed
    .split(/[\n,;]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

export function formatItemList(items: string[], fallback: string): string {
  if (items.length === 0) return fallback;
  return items.join(', ');
}

export function ExactProfileScreen({
  userAccount,
  childrenList = [],
  activeChildId,
  onAddChild,
  onSaveChildProfile,
  onDeleteChild,
  onSignOut,
  onExportData,
  onDeleteAccount,
}: ExactProfileScreenProps): React.JSX.Element {
  const theme = useCreciendoTheme();
  const insets = useSafeInsets();

  // Mode context para Claro / Oscuro / Sistema
  const modeContext = useModeContext();
  const currentMode: Mode = modeContext?.mode || 'system';

  // Mode: 'main' | 'child_profile' | 'privacy' | 'settings' | 'reminders'
  const [viewMode, setViewMode] = useState<'main' | 'child_profile' | 'privacy' | 'settings' | 'reminders'>('main');
  const [selectedChild, setSelectedChild] = useState<ChildProfileData | null>(null);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');

  // Estados de Acordeón Dinámico para Alergias y Antecedentes
  const [isAllergiesExpanded, setIsAllergiesExpanded] = useState(true);
  const [isHistoryExpanded, setIsHistoryExpanded] = useState(true);
  const [isDeletingAllergies, setIsDeletingAllergies] = useState(false);
  const [isDeletingHistory, setIsDeletingHistory] = useState(false);
  const [selectedAllergiesToDelete, setSelectedAllergiesToDelete] = useState<string[]>([]);
  const [selectedHistoryToDelete, setSelectedHistoryToDelete] = useState<string[]>([]);

  // Modal para agregar nueva alergia o antecedente
  const [showAddModal, setShowAddModal] = useState(false);
  const [addModalType, setAddModalType] = useState<'allergy' | 'history' | null>(null);
  const [newItemText, setNewItemText] = useState('');
  const [isSavingItem, setIsSavingItem] = useState(false);

  // Modales de edición individual para el perfil del niño
  const [showNameModal, setShowNameModal] = useState(false);
  const [tempName, setTempName] = useState('');
  const [isSavingName, setIsSavingName] = useState(false);

  const [showBloodModal, setShowBloodModal] = useState(false);
  const [tempBloodType, setTempBloodType] = useState('O+');
  const [isSavingBlood, setIsSavingBlood] = useState(false);

  const [showBirthMetricsModal, setShowBirthMetricsModal] = useState(false);
  const [tempBirthWeight, setTempBirthWeight] = useState('');
  const [tempBirthHeight, setTempBirthHeight] = useState('');
  const [tempBirthHead, setTempBirthHead] = useState('');
  const [isSavingBirthMetrics, setIsSavingBirthMetrics] = useState(false);

  // Export Data state
  const [exportingData, setExportingData] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const deletingAccountRef = React.useRef(false);

  const reminderChild = childrenList.find(child => child.id === activeChildId) ??
    (!activeChildId && childrenList.length === 1 ? childrenList[0] : undefined);
  const reminderChildId = reminderChild?.id;
  const [reminderState, setReminderState] = useState<{ childId?: string; items: ActiveNotificationItem[]; failed: boolean }>({ items: [], failed: false });
  useEffect(() => {
    let current = true;
    setReminderState({ childId: undefined, items: [], failed: false });
    if (reminderChildId) {
      void getActiveChildNotifications(reminderChildId, '').then(items => {
        if (current) setReminderState({ childId: reminderChildId, items, failed: false });
      }).catch(() => {
        if (current) setReminderState({ childId: reminderChildId, items: [], failed: true });
      });
    }
    return () => { current = false; };
  }, [reminderChildId, viewMode, childrenList]);
  const reminders = reminderState.childId === reminderChildId ? reminderState.items : [];

  // Mantener sincronizado el niño seleccionado únicamente cuando la prop childrenList cambie
  const prevChildrenListRef = React.useRef(childrenList);
  useEffect(() => {
    if (prevChildrenListRef.current !== childrenList) {
      prevChildrenListRef.current = childrenList;
      if (selectedChild) {
        const updated = childrenList.find((c) => c.id === selectedChild.id);
        setSelectedChild(updated ?? null);
      }
    }
  }, [childrenList, selectedChild]);

  // Consentimientos y Políticas Legales
  const [termsAccepted, setTermsAccepted] = useState(true);
  const [privacyAccepted, setPrivacyAccepted] = useState(true);
  const [aiConsentAccepted, setAiConsentAccepted] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const unsubscribe = AIConsentService.subscribe((accepted) => {
      if (isMounted) {
        setAiConsentAccepted(accepted);
      }
    });

    void (async () => {
      const consents = await AIConsentService.syncConsentsFromSupabase();
      if (isMounted) {
        setAiConsentAccepted(consents.aiConsentAccepted);
        setTermsAccepted(consents.termsAccepted);
        setPrivacyAccepted(consents.privacyAccepted);
      }
    })();

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [viewMode]);

  const handleToggleTerms = async (val: boolean) => {
    setTermsAccepted(val);
    await AIConsentService.saveTermsConsent(val);
  };

  const handleTogglePrivacy = async (val: boolean) => {
    setPrivacyAccepted(val);
    await AIConsentService.savePrivacyConsent(val);
  };

  const handleToggleAiConsent = async (val: boolean) => {
    setAiConsentAccepted(val);
    await AIConsentService.saveAIConsent(val);
  };

  // User Account data real
  const activeUser: UserAccountData = userAccount || {
    name: 'Mi Cuenta',
    email: 'usuario@correo.com',
    country: 'Colombia',

  };

  // Color tokens
  const primaryBlue = '#38BDF8';
  const cardBg = theme.surface;
  const inputBg = theme.inputBackground;
  const borderColor = theme.cardBorder;
  const textMuted = theme.textMuted;
  const inkText = theme.textPrimary;
  const stLate = '#EF4444';
  const stLateBg = 'rgba(239, 68, 68, 0.12)';

  // Safe area
  const safeTopPadding = Math.max(insets.top > 0 ? insets.top + 6 : 16, 20);
  const safeBottomPadding = (insets.bottom || 16) + 24;

  const handleOpenChildProfile = (child: ChildProfileData) => {
    setSelectedChild(child);
    setViewMode('child_profile');
  };

  const openEditName = () => {
    if (!selectedChild) return;
    setTempName(selectedChild.name);
    setShowNameModal(true);
  };

  const handleSaveName = async () => {
    if (!selectedChild) return;
    const trimmed = tempName.trim();
    if (!trimmed) {
      AppAlert.alert('Nombre requerido', 'Por favor ingresa el nombre de tu hijo(a).');
      return;
    }

    setIsSavingName(true);
    try {
      if (!onSaveChildProfile) throw new Error('El guardado no está disponible.');
      await onSaveChildProfile(selectedChild.id, { name: trimmed, silent: true });
      setSelectedChild((prev) => (prev?.id === selectedChild.id ? { ...prev, name: trimmed } : prev));
      setShowNameModal(false);
    } catch (err: any) {
      AppAlert.alert('Error', err?.message || 'No se pudo guardar el nombre.');
    } finally {
      setIsSavingName(false);
    }
  };

  const openEditBloodType = () => {
    if (!selectedChild) return;
    setTempBloodType(selectedChild.bloodType || 'Desconocido');
    setShowBloodModal(true);
  };

  const handleSaveBloodType = async (btToSave?: string) => {
    if (!selectedChild) return;
    const bloodType = btToSave || tempBloodType;
    setIsSavingBlood(true);
    try {
      if (!onSaveChildProfile) throw new Error('El guardado no está disponible.');
      await onSaveChildProfile(selectedChild.id, { bloodType, silent: true });
      setSelectedChild((prev) => (prev?.id === selectedChild.id ? { ...prev, bloodType } : prev));
      setShowBloodModal(false);
    } catch (err: any) {
      AppAlert.alert('Error', err?.message || 'No se pudo guardar el tipo de sangre.');
    } finally {
      setIsSavingBlood(false);
    }
  };

  const openEditBirthMetrics = () => {
    if (!selectedChild) return;
    setTempBirthWeight(selectedChild.birthWeightKg ? selectedChild.birthWeightKg.toString() : '');
    setTempBirthHeight(selectedChild.birthHeightCm ? selectedChild.birthHeightCm.toString() : '');
    setTempBirthHead(selectedChild.birthHeadCm ? selectedChild.birthHeadCm.toString() : '');
    setShowBirthMetricsModal(true);
  };

  const handleSaveBirthMetrics = async () => {
    if (!selectedChild) return;
    setIsSavingBirthMetrics(true);
    try {
      const weightNum = tempBirthWeight.trim() ? parseFloat(tempBirthWeight.replace(',', '.')) : undefined;
      const heightNum = tempBirthHeight.trim() ? parseFloat(tempBirthHeight.replace(',', '.')) : undefined;
      const headNum = tempBirthHead.trim() ? parseFloat(tempBirthHead.replace(',', '.')) : undefined;

      const updates = {
        birthWeightKg: weightNum,
        birthHeightCm: heightNum,
        birthHeadCm: headNum,
        silent: true,
      };

      if (!onSaveChildProfile) throw new Error('El guardado no está disponible.');
      await onSaveChildProfile(selectedChild.id, updates);
      setSelectedChild((prev) => prev?.id === selectedChild.id ? {...prev,...updates} : prev);
      setShowBirthMetricsModal(false);
    } catch (err: any) {
      AppAlert.alert('Error', err?.message || 'No se pudieron guardar las medidas.');
    } finally {
      setIsSavingBirthMetrics(false);
    }
  };

  const openAddModal = (type: 'allergy' | 'history') => {
    setAddModalType(type);
    setNewItemText('');
    setShowAddModal(true);
  };

  const handleSaveNewItem = async () => {
    if (!selectedChild || !addModalType) return;
    const trimmed = newItemText.trim();
    if (!trimmed) {
      AppAlert.alert('Campo requerido', 'Por favor ingresa la información a registrar.');
      return;
    }

    const field: 'allergies' | 'history' = addModalType === 'allergy' ? 'allergies' : 'history';
    const currentRaw = selectedChild[field] || '';
    const existingItems = parseItemList(currentRaw);

    if (existingItems.some((item) => item.toLowerCase() === trimmed.toLowerCase())) {
      AppAlert.alert('Ya registrado', 'Este elemento ya se encuentra en la lista.');
      return;
    }

    const newItems = [...existingItems, trimmed];
    const formatted = formatItemList(newItems, addModalType === 'allergy' ? 'Ninguna registrada' : 'Ninguno registrado');

    setIsSavingItem(true);
    try {
      const updatedChild: ChildProfileData = {
        ...selectedChild,
        [field]: formatted,
      };
      if (addModalType === 'allergy') {
        setIsAllergiesExpanded(true);
      } else {
        setIsHistoryExpanded(true);
      }

      if (!onSaveChildProfile) throw new Error('El guardado no está disponible.');
      await onSaveChildProfile(selectedChild.id, { [field]: formatted, silent: true });
      setSelectedChild((prev)=>prev?.id===selectedChild.id?updatedChild:prev);
      setShowAddModal(false);
      setNewItemText('');
    } catch (err: any) {
      AppAlert.alert('Error', err?.message || 'No se pudo guardar el registro.');
    } finally {
      setIsSavingItem(false);
    }
  };

  const toggleSelectDeleteAllergy = (item: string) => {
    setSelectedAllergiesToDelete((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const toggleSelectDeleteHistory = (item: string) => {
    setSelectedHistoryToDelete((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const handleConfirmDeleteItems = (type: 'allergy' | 'history') => {
    if (!selectedChild) return;
    const isAllergy = type === 'allergy';
    const selectedToDelete = isAllergy ? selectedAllergiesToDelete : selectedHistoryToDelete;

    if (selectedToDelete.length === 0) {
      AppAlert.alert('Selección vacía', 'Selecciona al menos un elemento para eliminar.');
      return;
    }

    const field: 'allergies' | 'history' = isAllergy ? 'allergies' : 'history';
    const label = isAllergy ? 'alergia(s)' : 'antecedente(s)';

    AppAlert.alert(
      '¿Eliminar elementos seleccionados?',
      `¿Estás seguro de que deseas eliminar ${selectedToDelete.length} ${label} de ${selectedChild.name}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            const currentRaw = selectedChild[field] || '';
            const existingItems = parseItemList(currentRaw);
            const remaining = existingItems.filter((i) => !selectedToDelete.includes(i));
            const fallback = isAllergy ? 'Ninguna registrada' : 'Ninguno registrado';
            const formatted = formatItemList(remaining, fallback);

            const updatedChild: ChildProfileData = {
              ...selectedChild,
              [field]: formatted,
            };
            try {
              if (!onSaveChildProfile) throw new Error('El guardado no está disponible.');
              await onSaveChildProfile(selectedChild.id, { [field]: formatted, silent: true });
              setSelectedChild((prev)=>prev?.id===selectedChild.id?updatedChild:prev);
              if (isAllergy) { setIsDeletingAllergies(false); setSelectedAllergiesToDelete([]); }
              else { setIsDeletingHistory(false); setSelectedHistoryToDelete([]); }
            } catch (error) { AppAlert.alert('Error',error instanceof Error?error.message:'No se pudo guardar el cambio.'); }
          },
        },
      ]
    );
  };

  const handlePickAvatar = () => {
    if (!selectedChild) return;
    AppAlert.alert('Foto del perfil', 'Selecciona el origen de la imagen', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Tomar foto',
        onPress: async () => {
          try {
            const { status } = await ImagePicker.requestCameraPermissionsAsync();
            if (status !== 'granted') {
              AppAlert.alert('Permiso requerido', 'Se requiere acceso a la cámara.');
              return;
            }
            const result = await ImagePicker.launchCameraAsync({
              allowsEditing: true,
              aspect: [1, 1],
              quality: 0.8,
            });
            if (!result.canceled && result.assets && result.assets[0]?.uri) {
              const newUri = result.assets[0].uri;
              if (onSaveChildProfile && selectedChild) {
                await onSaveChildProfile(selectedChild.id, {
                  avatarUrl: newUri,
                  newAvatarUri: newUri,
                  silent: true,
                });
              }
            }
          } catch (err) {
            console.warn('[handlePickAvatar] Error:', err);
          }
        },
      },
      {
        text: 'Elegir de galería',
        onPress: async () => {
          try {
            const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (status !== 'granted') {
              AppAlert.alert('Permiso requerido', 'Se requiere acceso a tus fotos.');
              return;
            }
            const result = await ImagePicker.launchImageLibraryAsync({
              mediaTypes: ['images'],
              allowsEditing: true,
              aspect: [1, 1],
              quality: 0.8,
            });
            if (!result.canceled && result.assets && result.assets[0]?.uri) {
              const newUri = result.assets[0].uri;
              if (onSaveChildProfile && selectedChild) {
                await onSaveChildProfile(selectedChild.id, {
                  avatarUrl: newUri,
                  newAvatarUri: newUri,
                  silent: true,
                });
              }
            }
          } catch (err) {
            console.warn('[handlePickAvatar] Error:', err);
          }
        },
      },
    ]);
  };

  const handleDeleteChildConfirm = (child: ChildProfileData) => {
    AppAlert.alert(
      `¿Eliminar perfil de ${child.name}?`,
      'Se retirará tu acceso a este perfil. Si no tiene otro tutor, sus chats y registros se eliminarán por etapas. Los perfiles compartidos se conservarán para los otros tutores. Tu cuenta seguirá activa.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              if (!onDeleteChild) throw new Error('El retiro del perfil no está disponible.');
              await onDeleteChild(child.id);
              setViewMode('main');
            } catch (err) { AppAlert.alert('Error', err instanceof Error ? err.message : 'No se pudo retirar el perfil.'); }
          },
        },
      ]
    );
  };

  const handleDeleteAccountAction = () => {
    if (deleteConfirmText.trim().toUpperCase() !== 'ELIMINAR') {
      AppAlert.alert('Confirmación requerida', 'Debes escribir la palabra ELIMINAR para proceder.');
      return;
    }

    AppAlert.alert(
      '¿Eliminar definitivamente tu cuenta?',
      'Se desactivará tu acceso. Los chats y los datos de los niños que no tengan otro tutor se eliminarán por etapas. Los perfiles compartidos con otro tutor se conservarán.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sí, eliminar cuenta',
          style: 'destructive',
          onPress: async () => {
              if (deletingAccountRef.current) return;
              deletingAccountRef.current = true;
            try {
              setDeletingAccount(true);
              if (!onDeleteAccount) throw new Error('El servicio de eliminación no está disponible.');
              await onDeleteAccount();
            } catch (err: any) {
              AppAlert.alert('Error', err?.message || 'No se pudo completar la eliminación de la cuenta.');
            } finally {
                deletingAccountRef.current = false;
              setDeletingAccount(false);
            }
          },
        },
      ]
    );
  };

  // =========================================================
  // VISTA 4: CONFIGURACIÓN (settings) con Tema Claro / Oscuro
  // =========================================================
  if (viewMode === 'settings') {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.appBar, { borderBottomColor: borderColor, paddingTop: safeTopPadding }]}>
          <Pressable
            testID="btn-back-settings"
            style={styles.iconBtnGhost}
            onPress={() => setViewMode('main')}
            accessibilityLabel="Atrás"
          >
            <Svg viewBox="0 0 24 24" width={24} height={24} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <Path d="M15.5 5 8.5 12l7 7" stroke={primaryBlue} />
            </Svg>
          </Pressable>
          <View style={styles.appBarTitleGroup}>
            <Text style={[styles.appBarTitle, { color: inkText }]}>Configuración</Text>
          </View>
          <View style={styles.spacer} />
        </View>

        <ScrollView
          style={styles.scrollContent}
          contentContainerStyle={[styles.scrollInner, { paddingBottom: safeBottomPadding }]}
          showsVerticalScrollIndicator={false}
        >
          {/* APARIENCIA / TEMAS CLARO Y OSCURO */}
          <View style={styles.sectionHeaderWrap}>
            <Text style={[styles.sectionLabel, { color: textMuted }]}>Tema y apariencia</Text>
          </View>
          <View style={[styles.rowsContainer, { backgroundColor: cardBg, borderColor }]}>
            {/* Modo Claro */}
            <Pressable
              testID="theme-light"
              style={[styles.rowItem, { borderBottomColor: borderColor, borderBottomWidth: 1 }]}
              onPress={() => modeContext?.setMode('light')}
            >
              <View style={[styles.iconBox, { backgroundColor: inputBg }]}>
                <Feather name="sun" size={18} color="#F59E0B" />
              </View>
              <View style={styles.rowTextCol}>
                <Text style={[styles.rowTitle, { color: inkText }]}>Modo claro</Text>
                <Text style={[styles.rowSub, { color: textMuted }]}>Fondo blanco y contrastes luminosos</Text>
              </View>
              {currentMode === 'light' ? (
                <Feather name="check" size={20} color={primaryBlue} />
              ) : null}
            </Pressable>

            {/* Modo Oscuro */}
            <Pressable
              testID="theme-dark"
              style={[styles.rowItem, { borderBottomColor: borderColor, borderBottomWidth: 1 }]}
              onPress={() => modeContext?.setMode('dark')}
            >
              <View style={[styles.iconBox, { backgroundColor: inputBg }]}>
                <Feather name="moon" size={18} color="#8B5CF6" />
              </View>
              <View style={styles.rowTextCol}>
                <Text style={[styles.rowTitle, { color: inkText }]}>Modo oscuro</Text>
                <Text style={[styles.rowSub, { color: textMuted }]}>Tonos noche y descanso visual</Text>
              </View>
              {currentMode === 'dark' ? (
                <Feather name="check" size={20} color={primaryBlue} />
              ) : null}
            </Pressable>

            {/* Automático */}
            <Pressable
              testID="theme-system"
              style={styles.rowItem}
              onPress={() => modeContext?.setMode('system')}
            >
              <View style={[styles.iconBox, { backgroundColor: inputBg }]}>
                <Feather name="smartphone" size={18} color={primaryBlue} />
              </View>
              <View style={styles.rowTextCol}>
                <Text style={[styles.rowTitle, { color: inkText }]}>Automático del sistema</Text>
                <Text style={[styles.rowSub, { color: textMuted }]}>Sincronizar con el tema de tu teléfono</Text>
              </View>
              {currentMode === 'system' ? (
                <Feather name="check" size={20} color={primaryBlue} />
              ) : null}
            </Pressable>
          </View>

          {/* Preferencias de Medición */}
          <View style={styles.sectionHeaderWrap}>
            <Text style={[styles.sectionLabel, { color: textMuted }]}>Preferencias</Text>
          </View>
          <View style={[styles.rowsContainer, { backgroundColor: cardBg, borderColor }]}>
            <View style={[styles.rowItem, { borderBottomColor: borderColor, borderBottomWidth: 1 }]}>
              <View style={[styles.iconBox, { backgroundColor: inputBg }]}>
                <Feather name="activity" size={18} color={primaryBlue} />
              </View>
              <View style={styles.rowTextCol}>
                <Text style={[styles.rowTitle, { color: inkText }]}>Sistema métrico</Text>
                <Text style={[styles.rowSub, { color: textMuted }]}>Kilogramos (kg) y centímetros (cm)</Text>
              </View>

            </View>

            <View style={styles.rowItem}>
              <View style={[styles.iconBox, { backgroundColor: inputBg }]}>
                <Feather name="globe" size={18} color={primaryBlue} />
              </View>
              <View style={styles.rowTextCol}>
                <Text style={[styles.rowTitle, { color: inkText }]}>Idioma</Text>
                <Text style={[styles.rowSub, { color: textMuted }]}>Español (Colombia / Esquema PAI)</Text>
              </View>
              <Feather name="check" size={18} color={primaryBlue} />
            </View>
          </View>
        </ScrollView>
      </View>
    );
  }

  // =========================================================
  // Only notices accepted by this device are presented as scheduled.
  if (viewMode === 'reminders') {
    return <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.appBar, { paddingTop: insets.top + 16, borderBottomColor: borderColor }]}>
        <Pressable testID="btn-back-reminders" accessibilityRole="button" accessibilityLabel="Volver al perfil" onPress={() => setViewMode('main')} style={{ padding: 12 }}>
          <Feather name="arrow-left" size={24} color={inkText} />
        </Pressable>
        <Text style={[styles.appBarTitle, { color: inkText }]}>Recordatorios</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <Text style={{ color: inkText }}>{reminderChild ? `Avisos de ${reminderChild.name} en este dispositivo` : 'Selecciona un niño para consultar sus avisos.'}</Text>
        {reminderChildId && reminderState.childId !== reminderChildId ? <ActivityIndicator accessibilityLabel="Consultando avisos programados" /> : reminderState.failed ?
          <Text accessibilityRole="alert" style={{ color: textMuted }}>No se pudieron consultar los avisos del teléfono. Vuelve a abrir esta sección para reintentar.</Text> :
          reminders.length ? reminders.map(item => <View key={item.id} style={[styles.reminderCard, { backgroundColor: cardBg, borderColor }]}>
            <Text style={[styles.reminderTitle, { color: inkText }]}>{item.title}</Text>
            <Text style={{ color: textMuted }}>{item.body}</Text>
          </View>) : reminderChildId ? <Text style={{ color: textMuted }}>No hay avisos programados para este niño en este dispositivo.</Text> : null}
        <Text style={{ color: textMuted }}>Puedes programar el aviso de una cita futura desde Controles. Los avisos requieren permiso de notificaciones en este teléfono.</Text>
      </ScrollView>
    </View>;
  }

  // VISTA 3: PRIVACIDAD Y DATOS (privacy)
  // =========================================================
  if (viewMode === 'privacy') {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.appBar, { borderBottomColor: borderColor, paddingTop: safeTopPadding }]}>
          <Pressable
            testID="btn-back-privacy"
            style={styles.iconBtnGhost}
            onPress={() => setViewMode('main')}
            accessibilityLabel="Atrás"
          >
            <Svg viewBox="0 0 24 24" width={24} height={24} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <Path d="M15.5 5 8.5 12l7 7" stroke={primaryBlue} />
            </Svg>
          </Pressable>
          <View style={styles.appBarTitleGroup}>
            <Text style={[styles.appBarTitle, { color: inkText }]}>Privacidad y datos</Text>
          </View>
          <View style={styles.spacer} />
        </View>

        <ScrollView
          style={styles.scrollContent}
          contentContainerStyle={[styles.scrollInner, { paddingBottom: safeBottomPadding }]}
          showsVerticalScrollIndicator={false}
        >
          {/* Card informativa con Escudo */}
          <View style={[styles.cardFlatPrivacy, { backgroundColor: cardBg, borderColor }]}>
            <View style={[styles.iconBoxSm, { backgroundColor: 'rgba(16, 185, 129, 0.12)' }]}>
              <ShieldCheckSvgIcon size={20} color="#10B981" />
            </View>
            <View style={styles.privacyTextCol}>
              <Text style={[styles.privacyTitle, { color: inkText }]}>Los datos de tus hijos son tuyos</Text>
              <Text style={[styles.privacySub, { color: textMuted }]}>
                Creciendo no vende ni comparte información de menores. Las fotos y documentos se almacenan cifrados.
              </Text>
            </View>
          </View>

          {/* SECCIÓN 1: POLÍTICAS Y CONSENTIMIENTOS */}
          <View style={styles.sectionHeaderWrap}>
            <Text style={[styles.sectionLabel, { color: textMuted }]}>Políticas y Consentimientos</Text>
          </View>
          <View style={[styles.rowsContainer, { backgroundColor: cardBg, borderColor }]}>
            {/* 1. Términos y Condiciones */}
            <View style={[styles.rowItem, { borderBottomColor: borderColor, borderBottomWidth: 1 }]}>
              <View style={[styles.iconBox, { backgroundColor: inputBg }]}>
                <DocSvgIcon size={18} color={primaryBlue} />
              </View>
              <View style={styles.rowTextCol}>
                <Text style={[styles.rowTitle, { color: inkText }]}>Términos y condiciones</Text>
                <TouchableOpacity
                  onPress={() => AIConsentService.openTermsAndConditions()}
                  style={styles.policyLinkTouch}
                  accessibilityRole="link"
                >
                  <Text style={[styles.policyLinkText, { color: primaryBlue }]}>
                    Ver documento oficial ↗
                  </Text>
                </TouchableOpacity>
              </View>
              <Switch
                testID="switch-terms-consent"
                value={termsAccepted}
                onValueChange={handleToggleTerms}
                trackColor={{ false: inputBg, true: primaryBlue }}
              />
            </View>

            {/* 2. Política de Privacidad */}
            <View style={[styles.rowItem, { borderBottomColor: borderColor, borderBottomWidth: 1 }]}>
              <View style={[styles.iconBox, { backgroundColor: inputBg }]}>
                <LockSvgIcon size={18} color={primaryBlue} />
              </View>
              <View style={styles.rowTextCol}>
                <Text style={[styles.rowTitle, { color: inkText }]}>Política de privacidad</Text>
                <TouchableOpacity
                  onPress={() => AIConsentService.openPrivacyPolicy()}
                  style={styles.policyLinkTouch}
                  accessibilityRole="link"
                >
                  <Text style={[styles.policyLinkText, { color: primaryBlue }]}>
                    Ver política de datos ↗
                  </Text>
                </TouchableOpacity>
              </View>
              <Switch
                testID="switch-privacy-consent"
                value={privacyAccepted}
                onValueChange={handleTogglePrivacy}
                trackColor={{ false: inputBg, true: primaryBlue }}
              />
            </View>

            {/* 3. Uso de IA para Fines Educativos */}
            <View style={styles.rowItem}>
              <View style={[styles.iconBox, { backgroundColor: 'rgba(56, 189, 248, 0.15)' }]}>
                <Feather name="cpu" size={18} color={primaryBlue} />
              </View>
              <View style={styles.rowTextCol}>
                <Text style={[styles.rowTitle, { color: inkText }]}>Uso de IA para fines educativos</Text>
                <TouchableOpacity
                  onPress={() => AIConsentService.openAIEducationalPolicy()}
                  style={styles.policyLinkTouch}
                  accessibilityRole="link"
                >
                  <Text style={[styles.policyLinkText, { color: primaryBlue }]}>
                    Ver aviso y límites de IA ↗
                  </Text>
                </TouchableOpacity>
                <Text style={[styles.rowSub, { color: textMuted, marginTop: 2 }]}>
                  {aiConsentAccepted ? 'Habilitado para consultas con Creciendo IA' : 'Deshabilitado (Bloquea el chat clínico)'}
                </Text>
              </View>
              <Switch
                testID="switch-ai-consent"
                value={aiConsentAccepted}
                onValueChange={handleToggleAiConsent}
                trackColor={{ false: inputBg, true: primaryBlue }}
              />
            </View>
          </View>

          {/* SECCIÓN 2: GESTIÓN DE INFORMACIÓN */}
          <View style={[styles.sectionHeaderWrap, { marginTop: 16 }]}>
            <Text style={[styles.sectionLabel, { color: textMuted }]}>Gestión de Información</Text>
          </View>
          <View style={[styles.rowsContainer, { backgroundColor: cardBg, borderColor }]}>
            <Pressable
              testID="btn-export-data"
              style={styles.rowItem}
              disabled={exportingData}
              onPress={async () => {
                try {
                  setExportingData(true);
                  if (onExportData) {
                    await onExportData();
                  } else {
                    const result = await exportAllUserDataAsJson();
                    if (result.success) {
                      AppAlert.alert('Descarga completada', `Se han exportado ${result.recordCount || 0} registros en formato JSON.`);
                    } else {
                      AppAlert.alert('Error', result.error || 'No se pudo generar el archivo de respaldo.');
                    }
                  }
                } catch (err: any) {
                  AppAlert.alert('Error', err?.message || 'Error durante la exportación.');
                } finally {
                  setExportingData(false);
                }
              }}
            >
              <View style={[styles.iconBox, { backgroundColor: inputBg }]}>
                {exportingData ? (
                  <ActivityIndicator size="small" color={primaryBlue} />
                ) : (
                  <Feather name="download" size={18} color={primaryBlue} />
                )}
              </View>
              <View style={styles.rowTextCol}>
                <Text style={[styles.rowTitle, { color: inkText }]}>Descargar mi información</Text>
                <Text style={[styles.rowSub, { color: textMuted }]}>
                  {exportingData ? 'Compilando registros...' : 'Respaldo completo de la cuenta en JSON'}
                </Text>
              </View>
              <Feather name="chevron-right" size={18} color={textMuted} />
            </Pressable>
          </View>

          {/* Card: Zona de Peligro (Eliminar cuenta) */}
          <View style={[styles.cardDanger, { borderColor: stLate, backgroundColor: cardBg }]}>
            <View style={styles.cardHeaderRow}>
              <TrashSvgIcon size={20} color={stLate} />
              <Text style={[styles.cardHeaderLabel, { color: stLate }]}>Eliminar cuenta y datos</Text>
            </View>

            <Text style={[styles.dangerDescription, { color: inkText }]}>
              Se desactivará tu acceso. Los chats y los datos de los niños que no tengan otro tutor se eliminarán por etapas. Los perfiles compartidos se conservarán para los otros tutores. Los datos eliminados no podrán recuperarse.
            </Text>

            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: textMuted }]}>Escribe ELIMINAR para confirmar</Text>
              <View style={[styles.inputBox, { backgroundColor: inputBg, borderColor }]}>
                <TextInput
                  testID="input-confirm-delete-account"
                  style={[styles.textInputFull, { color: inkText }]}
                  value={deleteConfirmText}
                  onChangeText={setDeleteConfirmText}
                  placeholder="ELIMINAR"
                  placeholderTextColor={textMuted}
                  autoCapitalize="characters"
                />
              </View>
            </View>

            <Pressable
              testID="btn-confirm-delete-account"
              style={[styles.btnDangerSolid, { backgroundColor: stLate, opacity: deletingAccount ? 0.7 : 1 }]}
              onPress={handleDeleteAccountAction}
              disabled={deletingAccount}
            >
              {deletingAccount ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.btnDangerSolidText}>Eliminar definitivamente</Text>
              )}
            </Pressable>
          </View>
        </ScrollView>
      </View>
    );
  }

  // =========================================================
  // VISTA 2: PERFIL DEL NIÑO (child-profile)
  // =========================================================
  if (viewMode === 'child_profile' && selectedChild) {
    const formattedBirth = (() => {
      if (!selectedChild.birthDate) return 'No registrada';
      const parts = selectedChild.birthDate.split('T')[0].split('-');
      if (parts.length === 3) {
        const year = parts[0];
        const monthIndex = parseInt(parts[1], 10) - 1;
        const day = parseInt(parts[2], 10);
        const monthNames = [
          'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
          'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
        ];
        return `${day} de ${monthNames[monthIndex] || ''} de ${year}`;
      }
      return selectedChild.birthDate;
    })();

    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <View style={[styles.appBar, { borderBottomColor: borderColor, paddingTop: safeTopPadding }]}>
          <Pressable
            testID="btn-back-child-profile"
            style={styles.iconBtnGhost}
            onPress={() => setViewMode('main')}
            accessibilityLabel="Atrás"
          >
            <Svg viewBox="0 0 24 24" width={24} height={24} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <Path d="M15.5 5 8.5 12l7 7" stroke={primaryBlue} />
            </Svg>
          </Pressable>
          <View style={styles.appBarTitleGroup}>
            <Text style={[styles.appBarTitle, { color: inkText }]}>{selectedChild.name}</Text>
          </View>
          <View style={styles.spacer} />
          <Pressable
            testID="btn-edit-child-profile"
            style={[styles.iconBtn, { borderColor }]}
            onPress={openEditName}
            accessibilityLabel="Editar nombre"
          >
            <Svg viewBox="0 0 24 24" width={18} height={18} fill="none" stroke={inkText} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <Path d="M4 20.1h4.1L18.6 9.6l-4.1-4.1L4 16z" />
              <Path d="M14.5 5.5l4.1 4.1" />
            </Svg>
          </Pressable>
        </View>

        <ScrollView
          style={styles.scrollContent}
          contentContainerStyle={[styles.scrollInner, { paddingBottom: safeBottomPadding }]}
          showsVerticalScrollIndicator={false}
        >
          {/* Hero Centrado */}
          <View style={styles.heroCenterCol}>
            <Pressable testID="btn-change-avatar" onPress={handlePickAvatar} style={{ position: 'relative' }}>
              <ChildAvatar childId={selectedChild.id} careSpaceId={selectedChild.careSpaceId} reference={selectedChild.avatarUrl} style={styles.avatarXlImage} fallback={(
                <View style={[styles.avatarXl, { backgroundColor: selectedChild.themeColor || primaryBlue }]}>
                  <Text style={styles.avatarXlText}>{selectedChild.avatarLetter || selectedChild.name[0]}</Text>
                </View>
              )} />
              <View style={[styles.editBadgeCircle, { backgroundColor: primaryBlue }]}>
                <Feather name="camera" size={14} color="#FFFFFF" />
              </View>
            </Pressable>
            <Pressable testID="btn-edit-child-name" onPress={openEditName} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={[styles.heroBigTitle, { color: inkText }]}>{selectedChild.name}</Text>
              <Feather name="edit-2" size={15} color={textMuted} />
            </Pressable>
            <Text style={[styles.heroAgeSub, { color: primaryBlue }]}>{selectedChild.ageFormatted}</Text>
          </View>

          {/* Rows de Datos Básicos */}
          <View style={[styles.rowsContainer, { backgroundColor: cardBg, borderColor }]}>
            <View style={[styles.rowItem, { borderBottomColor: borderColor, borderBottomWidth: 1 }]}>
              <View style={[styles.iconBox, { backgroundColor: inputBg }]}>
                <Feather name="calendar" size={18} color={primaryBlue} />
              </View>
              <View style={styles.rowTextCol}>
                <Text style={[styles.rowTitle, { color: inkText }]}>Fecha de nacimiento</Text>
                <Text style={[styles.rowSub, { color: textMuted }]}>{formattedBirth}</Text>
              </View>
            </View>

            <View style={[styles.rowItem, { borderBottomColor: borderColor, borderBottomWidth: 1 }]}>
              <View style={[styles.iconBox, { backgroundColor: inputBg }]}>
                <UserSvgIcon size={18} color={primaryBlue} />
              </View>
              <View style={styles.rowTextCol}>
                <Text style={[styles.rowTitle, { color: inkText }]}>Sexo</Text>
                <Text style={[styles.rowSub, { color: textMuted }]}>
                  {selectedChild.gender === 'female' ? 'Niña' : 'Niño'}
                </Text>
              </View>
            </View>

            <Pressable
              testID="btn-edit-blood-type"
              style={styles.rowItem}
              onPress={openEditBloodType}
            >
              <View style={[styles.iconBox, { backgroundColor: inputBg }]}>
                <InfoSvgIcon size={18} color={primaryBlue} />
              </View>
              <View style={styles.rowTextCol}>
                <Text style={[styles.rowTitle, { color: inkText }]}>Tipo de sangre</Text>
                <Text style={[styles.rowSub, { color: textMuted }]}>{selectedChild.bloodType || 'Desconocido'}</Text>
              </View>
              <Feather name="edit-2" size={16} color={textMuted} />
            </Pressable>
          </View>

          {/* Sección: Al nacer */}
          <View style={styles.sectionHeaderWrap}>
            <Text style={[styles.sectionLabel, { color: textMuted }]}>Al nacer</Text>
          </View>
          <Pressable
            testID="btn-edit-birth-metrics"
            style={[styles.miniboardBox, { backgroundColor: cardBg, borderColor }]}
            onPress={openEditBirthMetrics}
          >
            <View style={styles.metricCol}>
              <Text style={[styles.metricVal, { color: inkText }]}>
                {selectedChild.birthWeightKg ? selectedChild.birthWeightKg.toString().replace('.', ',') : '-'}
              </Text>
              <Text style={[styles.metricLbl, { color: textMuted }]}>kg</Text>
            </View>
            <View style={styles.metricCol}>
              <Text style={[styles.metricVal, { color: inkText }]}>
                {selectedChild.birthHeightCm ? selectedChild.birthHeightCm.toString().replace('.', ',') : '-'}
              </Text>
              <Text style={[styles.metricLbl, { color: textMuted }]}>cm talla</Text>
            </View>
            <View style={styles.metricCol}>
              <Text style={[styles.metricVal, { color: inkText }]}>
                {selectedChild.birthHeadCm ? selectedChild.birthHeadCm.toString().replace('.', ',') : '-'}
              </Text>
              <Text style={[styles.metricLbl, { color: textMuted }]}>cm cefálico</Text>
            </View>
          </Pressable>

          {/* Sección: Salud y Antecedentes con Acordeones Dinámicos */}
          <View style={styles.sectionHeaderWrap}>
            <Text style={[styles.sectionLabel, { color: textMuted }]}>Salud y Antecedentes</Text>
          </View>

          {/* ACORDEÓN 1: ALERGIAS */}
          {(() => {
            const allergyItems = parseItemList(selectedChild.allergies);
            return (
              <View style={[styles.accordionCard, { backgroundColor: cardBg, borderColor }]}>
                <View style={styles.accordionHeaderRow}>
                  <Pressable
                    testID="btn-toggle-allergies-accordion"
                    style={styles.accordionTitleArea}
                    onPress={() => setIsAllergiesExpanded((prev) => !prev)}
                  >
                    <View style={[styles.iconBox, { backgroundColor: inputBg }]}>
                      <ShieldCheckSvgIcon size={18} color={primaryBlue} />
                    </View>
                    <View style={styles.accordionTextCol}>
                      <View style={styles.badgeRow}>
                        <Text style={[styles.rowTitle, { color: inkText }]}>Alergias</Text>
                        <View style={[styles.countBadge, { backgroundColor: allergyItems.length > 0 ? 'rgba(56, 189, 248, 0.15)' : inputBg }]}>
                          <Text style={[styles.countBadgeText, { color: allergyItems.length > 0 ? primaryBlue : textMuted }]}>
                            {allergyItems.length}
                          </Text>
                        </View>
                      </View>
                      {!isAllergiesExpanded && (
                        <Text style={[styles.rowSub, { color: textMuted }]} numberOfLines={1}>
                          {allergyItems.length > 0 ? allergyItems.join(', ') : 'Ninguna registrada'}
                        </Text>
                      )}
                    </View>
                  </Pressable>

                  <View style={styles.accordionActionsRow}>
                    {/* Botón Eliminar / Papelera */}
                    {allergyItems.length > 0 && (
                      <Pressable
                        testID="btn-trash-allergies"
                        style={[
                          styles.accordionIconBtn,
                          { backgroundColor: isDeletingAllergies ? stLateBg : inputBg },
                          isDeletingAllergies && { borderColor: stLate, borderWidth: 1 },
                        ]}
                        onPress={() => {
                          setIsDeletingAllergies((prev) => !prev);
                          setSelectedAllergiesToDelete([]);
                          if (!isAllergiesExpanded) setIsAllergiesExpanded(true);
                        }}
                        accessibilityLabel="Modo eliminar alergias"
                      >
                        <TrashSvgIcon size={15} color={isDeletingAllergies ? stLate : textMuted} />
                      </Pressable>
                    )}

                    {/* Botón Agregar (+) */}
                    <Pressable
                      testID="btn-add-allergy"
                      style={[styles.accordionIconBtn, { backgroundColor: inputBg }]}
                      onPress={() => openAddModal('allergy')}
                      accessibilityLabel="Agregar alergia"
                    >
                      <Feather name="plus" size={17} color={primaryBlue} />
                    </Pressable>

                    {/* Botón Desplegar Acordeón */}
                    <Pressable
                      style={styles.accordionChevronBtn}
                      onPress={() => setIsAllergiesExpanded((prev) => !prev)}
                      accessibilityLabel="Desplegar alergias"
                    >
                      <Feather
                        name={isAllergiesExpanded ? 'chevron-up' : 'chevron-down'}
                        size={20}
                        color={textMuted}
                      />
                    </Pressable>
                  </View>
                </View>

                {/* Contenido Desplegado: Alergias */}
                {isAllergiesExpanded && (
                  <View style={[styles.accordionBody, { borderTopColor: borderColor, borderTopWidth: 1 }]}>
                    {isDeletingAllergies && (
                      <View style={[styles.deleteModeBanner, { backgroundColor: stLateBg }]}>
                        <Text style={[styles.deleteModeText, { color: stLate }]}>
                          Selecciona las alergias que deseas eliminar:
                        </Text>
                      </View>
                    )}

                    {allergyItems.length === 0 ? (
                      <View style={styles.emptyAccordionBox}>
                        <Text style={[styles.emptyAccordionText, { color: textMuted }]}>
                          No hay alergias registradas para este menor.
                        </Text>
                        <Pressable
                          testID="btn-empty-add-allergy"
                          style={[styles.addFirstBtn, { borderColor: primaryBlue }]}
                          onPress={() => openAddModal('allergy')}
                        >
                          <Feather name="plus" size={15} color={primaryBlue} />
                          <Text style={[styles.addFirstBtnText, { color: primaryBlue }]}>Agregar alergia</Text>
                        </Pressable>
                      </View>
                    ) : (
                      <View style={styles.itemsListContainer}>
                        {allergyItems.map((item, idx) => {
                          const isSelected = selectedAllergiesToDelete.includes(item);
                          return (
                            <Pressable
                              key={`allergy-${idx}-${item}`}
                              testID={`allergy-item-${idx}`}
                              style={[
                                styles.itemRowCard,
                                {
                                  backgroundColor: inputBg,
                                  borderColor: isSelected ? stLate : borderColor,
                                },
                              ]}
                              onPress={() => {
                                if (isDeletingAllergies) {
                                  toggleSelectDeleteAllergy(item);
                                }
                              }}
                            >
                              {isDeletingAllergies ? (
                                <View style={styles.checkCircleWrapper}>
                                  <View
                                    style={[
                                      styles.checkCircle,
                                      isSelected && { backgroundColor: stLate, borderColor: stLate },
                                    ]}
                                  >
                                    {isSelected && <Feather name="check" size={12} color="#FFFFFF" />}
                                  </View>
                                </View>
                              ) : (
                                <View style={[styles.bulletDot, { backgroundColor: primaryBlue }]} />
                              )}
                              <Text
                                style={[
                                  styles.itemText,
                                  { color: inkText },
                                  isSelected && { color: stLate, fontWeight: '600' },
                                ]}
                              >
                                {item}
                              </Text>
                            </Pressable>
                          );
                        })}

                        {/* Barra de acción en Modo Eliminación */}
                        {isDeletingAllergies && (
                          <View style={styles.deleteActionBar}>
                            <Pressable
                              style={[styles.cancelDeleteBtn, { borderColor }]}
                              onPress={() => {
                                setIsDeletingAllergies(false);
                                setSelectedAllergiesToDelete([]);
                              }}
                            >
                              <Text style={[styles.cancelDeleteBtnText, { color: inkText }]}>Cancelar</Text>
                            </Pressable>
                            <Pressable
                              testID="btn-confirm-delete-allergies"
                              style={[
                                styles.confirmDeleteBtn,
                                { backgroundColor: stLate, opacity: selectedAllergiesToDelete.length > 0 ? 1 : 0.5 },
                              ]}
                              disabled={selectedAllergiesToDelete.length === 0}
                              onPress={() => handleConfirmDeleteItems('allergy')}
                            >
                              <TrashSvgIcon size={14} color="#FFFFFF" />
                              <Text style={styles.confirmDeleteBtnText}>
                                Eliminar ({selectedAllergiesToDelete.length})
                              </Text>
                            </Pressable>
                          </View>
                        )}
                      </View>
                    )}
                  </View>
                )}
              </View>
            );
          })()}

          {/* ACORDEÓN 2: ANTECEDENTES RELEVANTES */}
          {(() => {
            const historyItems = parseItemList(selectedChild.history);
            return (
              <View style={[styles.accordionCard, { backgroundColor: cardBg, borderColor, marginTop: 10 }]}>
                <View style={styles.accordionHeaderRow}>
                  <Pressable
                    testID="btn-toggle-history-accordion"
                    style={styles.accordionTitleArea}
                    onPress={() => setIsHistoryExpanded((prev) => !prev)}
                  >
                    <View style={[styles.iconBox, { backgroundColor: inputBg }]}>
                      <DocSvgIcon size={18} color={primaryBlue} />
                    </View>
                    <View style={styles.accordionTextCol}>
                      <View style={styles.badgeRow}>
                        <Text style={[styles.rowTitle, { color: inkText }]}>Antecedentes relevantes</Text>
                        <View style={[styles.countBadge, { backgroundColor: historyItems.length > 0 ? 'rgba(56, 189, 248, 0.15)' : inputBg }]}>
                          <Text style={[styles.countBadgeText, { color: historyItems.length > 0 ? primaryBlue : textMuted }]}>
                            {historyItems.length}
                          </Text>
                        </View>
                      </View>
                      {!isHistoryExpanded && (
                        <Text style={[styles.rowSub, { color: textMuted }]} numberOfLines={1}>
                          {historyItems.length > 0 ? historyItems.join(', ') : 'Ninguno registrado'}
                        </Text>
                      )}
                    </View>
                  </Pressable>

                  <View style={styles.accordionActionsRow}>
                    {/* Botón Eliminar / Papelera */}
                    {historyItems.length > 0 && (
                      <Pressable
                        testID="btn-trash-history"
                        style={[
                          styles.accordionIconBtn,
                          { backgroundColor: isDeletingHistory ? stLateBg : inputBg },
                          isDeletingHistory && { borderColor: stLate, borderWidth: 1 },
                        ]}
                        onPress={() => {
                          setIsDeletingHistory((prev) => !prev);
                          setSelectedHistoryToDelete([]);
                          if (!isHistoryExpanded) setIsHistoryExpanded(true);
                        }}
                        accessibilityLabel="Modo eliminar antecedentes"
                      >
                        <TrashSvgIcon size={15} color={isDeletingHistory ? stLate : textMuted} />
                      </Pressable>
                    )}

                    {/* Botón Agregar (+) */}
                    <Pressable
                      testID="btn-add-history"
                      style={[styles.accordionIconBtn, { backgroundColor: inputBg }]}
                      onPress={() => openAddModal('history')}
                      accessibilityLabel="Agregar antecedente"
                    >
                      <Feather name="plus" size={17} color={primaryBlue} />
                    </Pressable>

                    {/* Botón Desplegar Acordeón */}
                    <Pressable
                      style={styles.accordionChevronBtn}
                      onPress={() => setIsHistoryExpanded((prev) => !prev)}
                      accessibilityLabel="Desplegar antecedentes"
                    >
                      <Feather
                        name={isHistoryExpanded ? 'chevron-up' : 'chevron-down'}
                        size={20}
                        color={textMuted}
                      />
                    </Pressable>
                  </View>
                </View>

                {/* Contenido Desplegado: Antecedentes */}
                {isHistoryExpanded && (
                  <View style={[styles.accordionBody, { borderTopColor: borderColor, borderTopWidth: 1 }]}>
                    {isDeletingHistory && (
                      <View style={[styles.deleteModeBanner, { backgroundColor: stLateBg }]}>
                        <Text style={[styles.deleteModeText, { color: stLate }]}>
                          Selecciona los antecedentes que deseas eliminar:
                        </Text>
                      </View>
                    )}

                    {historyItems.length === 0 ? (
                      <View style={styles.emptyAccordionBox}>
                        <Text style={[styles.emptyAccordionText, { color: textMuted }]}>
                          No hay antecedentes registrados para este menor.
                        </Text>
                        <Pressable
                          testID="btn-empty-add-history"
                          style={[styles.addFirstBtn, { borderColor: primaryBlue }]}
                          onPress={() => openAddModal('history')}
                        >
                          <Feather name="plus" size={15} color={primaryBlue} />
                          <Text style={[styles.addFirstBtnText, { color: primaryBlue }]}>Agregar antecedente</Text>
                        </Pressable>
                      </View>
                    ) : (
                      <View style={styles.itemsListContainer}>
                        {historyItems.map((item, idx) => {
                          const isSelected = selectedHistoryToDelete.includes(item);
                          return (
                            <Pressable
                              key={`hist-${idx}-${item}`}
                              testID={`history-item-${idx}`}
                              style={[
                                styles.itemRowCard,
                                {
                                  backgroundColor: inputBg,
                                  borderColor: isSelected ? stLate : borderColor,
                                },
                              ]}
                              onPress={() => {
                                if (isDeletingHistory) {
                                  toggleSelectDeleteHistory(item);
                                }
                              }}
                            >
                              {isDeletingHistory ? (
                                <View style={styles.checkCircleWrapper}>
                                  <View
                                    style={[
                                      styles.checkCircle,
                                      isSelected && { backgroundColor: stLate, borderColor: stLate },
                                    ]}
                                  >
                                    {isSelected && <Feather name="check" size={12} color="#FFFFFF" />}
                                  </View>
                                </View>
                              ) : (
                                <View style={[styles.bulletDot, { backgroundColor: primaryBlue }]} />
                              )}
                              <Text
                                style={[
                                  styles.itemText,
                                  { color: inkText },
                                  isSelected && { color: stLate, fontWeight: '600' },
                                ]}
                              >
                                {item}
                              </Text>
                            </Pressable>
                          );
                        })}

                        {/* Barra de acción en Modo Eliminación */}
                        {isDeletingHistory && (
                          <View style={styles.deleteActionBar}>
                            <Pressable
                              style={[styles.cancelDeleteBtn, { borderColor }]}
                              onPress={() => {
                                setIsDeletingHistory(false);
                                setSelectedHistoryToDelete([]);
                              }}
                            >
                              <Text style={[styles.cancelDeleteBtnText, { color: inkText }]}>Cancelar</Text>
                            </Pressable>
                            <Pressable
                              testID="btn-confirm-delete-history"
                              style={[
                                styles.confirmDeleteBtn,
                                { backgroundColor: stLate, opacity: selectedHistoryToDelete.length > 0 ? 1 : 0.5 },
                              ]}
                              disabled={selectedHistoryToDelete.length === 0}
                              onPress={() => handleConfirmDeleteItems('history')}
                            >
                              <TrashSvgIcon size={14} color="#FFFFFF" />
                              <Text style={styles.confirmDeleteBtnText}>
                                Eliminar ({selectedHistoryToDelete.length})
                              </Text>
                            </Pressable>
                          </View>
                        )}
                      </View>
                    )}
                  </View>
                )}
              </View>
            );
          })()}

          {/* Fila de Peligro: Eliminar perfil del niño */}
          <View style={[styles.rowsContainer, { backgroundColor: cardBg, borderColor, marginTop: 14 }]}>
            <Pressable
              testID="btn-delete-child"
              style={styles.rowItem}
              onPress={() => handleDeleteChildConfirm(selectedChild)}
            >
              <View style={[styles.iconBox, { backgroundColor: stLateBg }]}>
                <TrashSvgIcon size={18} color={stLate} />
              </View>
              <View style={styles.rowTextCol}>
                <Text style={[styles.rowTitle, { color: stLate }]}>Eliminar perfil de {selectedChild.name}</Text>
                <Text style={[styles.rowSub, { color: textMuted }]}>Borra todos sus registros</Text>
              </View>
              <Feather name="chevron-right" size={18} color={textMuted} />
            </Pressable>
          </View>
        </ScrollView>

        {/* Modal: Agregar Alergia / Antecedente */}
        {showAddModal && (
          <DialogAwareModal
            visible={showAddModal}
            transparent
            animationType="slide"
            onRequestClose={() => setShowAddModal(false)}
          >
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
              style={styles.silentModalOverlay}
            >
              <View style={[styles.silentModalContent, { backgroundColor: cardBg, borderColor }]}>
                <View style={styles.silentModalHeader}>
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text style={[styles.silentModalTitle, { color: inkText }]}>
                      {addModalType === 'allergy' ? 'Agregar Alergia o Intolerancia' : 'Agregar Antecedente Médico'}
                    </Text>
                    <Text style={[styles.silentModalSub, { color: textMuted }]}>
                      {addModalType === 'allergy'
                        ? `Registra una alergia o reacción observada en ${selectedChild?.name || 'el menor'}.`
                        : `Registra un antecedente familiar, perinatal o clínico de ${selectedChild?.name || 'el menor'}.`}
                    </Text>
                  </View>
                  <Pressable
                    testID="btn-close-add-modal"
                    style={styles.iconBtnGhost}
                    onPress={() => setShowAddModal(false)}
                  >
                    <Feather name="x" size={22} color={textMuted} />
                  </Pressable>
                </View>

                <View style={[styles.editInputCard, { backgroundColor: inputBg, borderColor, marginVertical: 12 }]}>
                  <TextInput
                    testID="input-new-health-item"
                    style={[styles.editTextInputMulti, { color: inkText }]}
                    value={newItemText}
                    onChangeText={setNewItemText}
                    placeholder={
                      addModalType === 'allergy'
                        ? 'Ej. Proteína de leche de vaca (APLV), Penicilina, Huevo...'
                        : 'Ej. Parto por cesárea a las 38 semanas, Reflujo gastroesofágico...'
                    }
                    placeholderTextColor={textMuted}
                    multiline
                    numberOfLines={3}
                    autoFocus
                  />
                </View>

                <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
                  <Pressable
                    style={[styles.cancelDeleteBtn, { flex: 1, borderColor, height: 48 }]}
                    onPress={() => setShowAddModal(false)}
                    disabled={isSavingItem}
                  >
                    <Text style={[styles.cancelDeleteBtnText, { color: inkText }]}>Cancelar</Text>
                  </Pressable>
                  <Pressable
                    testID="btn-save-new-health-item"
                    style={[styles.btnPrimarySolid, { flex: 2, height: 48, backgroundColor: primaryBlue }]}
                    onPress={handleSaveNewItem}
                    disabled={isSavingItem || !newItemText.trim()}
                  >
                    {isSavingItem ? (
                      <ActivityIndicator color="#0B0F17" />
                    ) : (
                      <Text style={styles.btnPrimarySolidText}>Guardar</Text>
                    )}
                  </Pressable>
                </View>
              </View>
            </KeyboardAvoidingView>
          </DialogAwareModal>
        )}

        {/* Modal: Editar Nombre */}
        {showNameModal && (
          <DialogAwareModal
            visible={showNameModal}
            transparent
            animationType="slide"
            onRequestClose={() => setShowNameModal(false)}
          >
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
              style={styles.silentModalOverlay}
            >
              <View style={[styles.silentModalContent, { backgroundColor: cardBg, borderColor }]}>
                <View style={styles.silentModalHeader}>
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text style={[styles.silentModalTitle, { color: inkText }]}>Editar nombre</Text>
                    <Text style={[styles.silentModalSub, { color: textMuted }]}>
                      Actualiza el nombre completo de tu hijo(a).
                    </Text>
                  </View>
                  <Pressable
                    testID="btn-close-name-modal"
                    style={styles.iconBtnGhost}
                    onPress={() => setShowNameModal(false)}
                  >
                    <Feather name="x" size={22} color={textMuted} />
                  </Pressable>
                </View>

                <View style={[styles.editInputCard, { backgroundColor: inputBg, borderColor, marginVertical: 12 }]}>
                  <TextInput
                    testID="input-modal-child-name"
                    style={[styles.editTextInput, { color: inkText }]}
                    value={tempName}
                    onChangeText={setTempName}
                    placeholder="Nombre de tu hijo(a)"
                    placeholderTextColor={textMuted}
                    autoFocus
                  />
                </View>

                <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
                  <Pressable
                    style={[styles.cancelDeleteBtn, { flex: 1, borderColor, height: 48 }]}
                    onPress={() => setShowNameModal(false)}
                    disabled={isSavingName}
                  >
                    <Text style={[styles.cancelDeleteBtnText, { color: inkText }]}>Cancelar</Text>
                  </Pressable>
                  <Pressable
                    testID="btn-save-child-name"
                    style={[styles.btnPrimarySolid, { flex: 2, height: 48, backgroundColor: primaryBlue }]}
                    onPress={handleSaveName}
                    disabled={isSavingName || !tempName.trim()}
                  >
                    {isSavingName ? (
                      <ActivityIndicator color="#0B0F17" />
                    ) : (
                      <Text style={styles.btnPrimarySolidText}>Guardar</Text>
                    )}
                  </Pressable>
                </View>
              </View>
            </KeyboardAvoidingView>
          </DialogAwareModal>
        )}

        {/* Modal: Tipo de Sangre */}
        {showBloodModal && (
          <DialogAwareModal
            visible={showBloodModal}
            transparent
            animationType="slide"
            onRequestClose={() => setShowBloodModal(false)}
          >
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
              style={styles.silentModalOverlay}
            >
              <View style={[styles.silentModalContent, { backgroundColor: cardBg, borderColor }]}>
                <View style={styles.silentModalHeader}>
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text style={[styles.silentModalTitle, { color: inkText }]}>Tipo de sangre</Text>
                    <Text style={[styles.silentModalSub, { color: textMuted }]}>
                      Selecciona el grupo sanguíneo de {selectedChild?.name || 'tu hijo(a)'}.
                    </Text>
                  </View>
                  <Pressable
                    testID="btn-close-blood-modal"
                    style={styles.iconBtnGhost}
                    onPress={() => setShowBloodModal(false)}
                  >
                    <Feather name="x" size={22} color={textMuted} />
                  </Pressable>
                </View>

                <View style={[styles.bloodTypesGrid, { marginVertical: 14 }]}>
                  {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bt) => {
                    const isSelected = tempBloodType === bt;
                    return (
                      <Pressable
                        key={bt}
                        testID={`btn-select-blood-${bt}`}
                        style={[
                          styles.bloodTypePill,
                          {
                            backgroundColor: isSelected ? primaryBlue : inputBg,
                            borderColor: isSelected ? primaryBlue : borderColor,
                            paddingHorizontal: 16,
                            paddingVertical: 10,
                          },
                        ]}
                        onPress={() => setTempBloodType(bt)}
                      >
                        <Text
                          style={[
                            styles.bloodTypePillText,
                            { color: isSelected ? '#0B0F17' : inkText, fontWeight: isSelected ? '800' : '600' },
                          ]}
                        >
                          {bt}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
                  <Pressable
                    style={[styles.cancelDeleteBtn, { flex: 1, borderColor, height: 48 }]}
                    onPress={() => setShowBloodModal(false)}
                    disabled={isSavingBlood}
                  >
                    <Text style={[styles.cancelDeleteBtnText, { color: inkText }]}>Cancelar</Text>
                  </Pressable>
                  <Pressable
                    testID="btn-save-blood-type"
                    style={[styles.btnPrimarySolid, { flex: 2, height: 48, backgroundColor: primaryBlue }]}
                    onPress={() => handleSaveBloodType()}
                    disabled={isSavingBlood}
                  >
                    {isSavingBlood ? (
                      <ActivityIndicator color="#0B0F17" />
                    ) : (
                      <Text style={styles.btnPrimarySolidText}>Guardar</Text>
                    )}
                  </Pressable>
                </View>
              </View>
            </KeyboardAvoidingView>
          </DialogAwareModal>
        )}

        {/* Modal: Medidas al Nacer */}
        {showBirthMetricsModal && (
          <DialogAwareModal
            visible={showBirthMetricsModal}
            transparent
            animationType="slide"
            onRequestClose={() => setShowBirthMetricsModal(false)}
          >
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : undefined}
              style={styles.silentModalOverlay}
            >
              <View style={[styles.silentModalContent, { backgroundColor: cardBg, borderColor }]}>
                <View style={styles.silentModalHeader}>
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text style={[styles.silentModalTitle, { color: inkText }]}>Valores al nacer</Text>
                    <Text style={[styles.silentModalSub, { color: textMuted }]}>
                      Registra las medidas neonatales de {selectedChild?.name || 'tu hijo(a)'}.
                    </Text>
                  </View>
                  <Pressable
                    testID="btn-close-birth-modal"
                    style={styles.iconBtnGhost}
                    onPress={() => setShowBirthMetricsModal(false)}
                  >
                    <Feather name="x" size={22} color={textMuted} />
                  </Pressable>
                </View>

                <View style={[styles.birthMeasRow, { marginVertical: 12 }]}>
                  <View style={[styles.birthMeasCol, { backgroundColor: inputBg, borderColor }]}>
                    <Text style={[styles.birthMeasLabel, { color: textMuted }]}>Peso (kg)</Text>
                    <TextInput
                      testID="input-modal-birth-weight"
                      style={[styles.birthMeasInput, { color: inkText }]}
                      value={tempBirthWeight}
                      onChangeText={setTempBirthWeight}
                      placeholder="3.2"
                      placeholderTextColor={textMuted}
                      keyboardType="decimal-pad"
                    />
                  </View>

                  <View style={[styles.birthMeasCol, { backgroundColor: inputBg, borderColor }]}>
                    <Text style={[styles.birthMeasLabel, { color: textMuted }]}>Talla (cm)</Text>
                    <TextInput
                      testID="input-modal-birth-height"
                      style={[styles.birthMeasInput, { color: inkText }]}
                      value={tempBirthHeight}
                      onChangeText={setTempBirthHeight}
                      placeholder="50"
                      placeholderTextColor={textMuted}
                      keyboardType="decimal-pad"
                    />
                  </View>

                  <View style={[styles.birthMeasCol, { backgroundColor: inputBg, borderColor }]}>
                    <Text style={[styles.birthMeasLabel, { color: textMuted }]}>Cefálico (cm)</Text>
                    <TextInput
                      testID="input-modal-birth-head"
                      style={[styles.birthMeasInput, { color: inkText }]}
                      value={tempBirthHead}
                      onChangeText={setTempBirthHead}
                      placeholder="35"
                      placeholderTextColor={textMuted}
                      keyboardType="decimal-pad"
                    />
                  </View>
                </View>

                <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
                  <Pressable
                    style={[styles.cancelDeleteBtn, { flex: 1, borderColor, height: 48 }]}
                    onPress={() => setShowBirthMetricsModal(false)}
                    disabled={isSavingBirthMetrics}
                  >
                    <Text style={[styles.cancelDeleteBtnText, { color: inkText }]}>Cancelar</Text>
                  </Pressable>
                  <Pressable
                    testID="btn-save-birth-metrics"
                    style={[styles.btnPrimarySolid, { flex: 2, height: 48, backgroundColor: primaryBlue }]}
                    onPress={handleSaveBirthMetrics}
                    disabled={isSavingBirthMetrics}
                  >
                    {isSavingBirthMetrics ? (
                      <ActivityIndicator color="#0B0F17" />
                    ) : (
                      <Text style={styles.btnPrimarySolidText}>Guardar</Text>
                    )}
                  </Pressable>
                </View>
              </View>
            </KeyboardAvoidingView>
          </DialogAwareModal>
        )}
      </View>
    );
  }

  // =========================================================
  // VISTA 1: PERFIL PRINCIPAL (main)
  // =========================================================
  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.appBar, { borderBottomColor: borderColor, paddingTop: safeTopPadding }]}>
        <View style={styles.appBarTitleGroup}>
          <Text style={[styles.appBarTitle, { color: inkText }]}>Perfil</Text>
        </View>
        <View style={styles.spacer} />
      </View>

      <ScrollView
        style={styles.scrollContent}
        contentContainerStyle={[styles.scrollInner, { paddingBottom: safeBottomPadding }]}
        showsVerticalScrollIndicator={false}
      >
        {/* SECCIÓN 1: MIS HIJOS */}
        <View style={styles.sectionHeaderWrap}>
          <Text style={[styles.sectionLabel, { color: textMuted }]}>Mis hijos</Text>
        </View>

        <View style={[styles.rowsContainer, { backgroundColor: cardBg, borderColor }]}>
          {childrenList.length > 0 ? (
            childrenList.map((ch, idx) => (
              <Pressable
                key={ch.id || idx}
                testID={`child-item-${ch.id}`}
                style={[
                  styles.rowItem,
                  { borderBottomColor: borderColor, borderBottomWidth: 1 },
                ]}
                onPress={() => handleOpenChildProfile(ch)}
              >
                <ChildAvatar childId={ch.id} careSpaceId={ch.careSpaceId} reference={ch.avatarUrl} style={styles.avatarSmImage} fallback={(
                  <View style={[styles.avatarSm, { backgroundColor: ch.themeColor || primaryBlue }]}>
                    <Text style={styles.avatarSmText}>{ch.avatarLetter || ch.name[0]}</Text>
                  </View>
                )} />
                <View style={styles.rowTextCol}>
                  <Text style={[styles.rowTitle, { color: inkText }]}>{ch.name}</Text>
                  <Text style={[styles.rowSub, { color: textMuted }]}>{ch.ageFormatted}</Text>
                </View>
                <Feather name="chevron-right" size={18} color={textMuted} />
              </Pressable>
            ))
          ) : (
            <View style={styles.emptyChildrenBox}>
              <Feather name="users" size={24} color={primaryBlue} />
              <Text style={[styles.emptyChildrenTitle, { color: inkText }]}>No tienes hijos registrados</Text>
              <Text style={[styles.emptyChildrenSub, { color: textMuted }]}>
                Agrega el perfil de tu bebé para comenzar a monitorear su salud y controles.
              </Text>
            </View>
          )}

          {/* Agregar hijo */}
          <Pressable
            testID="btn-profile-add-child"
            style={styles.rowItem}
            onPress={() => {
              if (onAddChild) onAddChild();
              else AppAlert.alert('Agregar hijo', 'Navegando al formulario para registrar un nuevo hijo.');
            }}
          >
            <View style={[styles.iconBox, { backgroundColor: inputBg }]}>
              <Svg viewBox="0 0 24 24" width={18} height={18} fill="none" stroke={inkText} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <Path d="M12 5.2v13.6M5.2 12h13.6" />
              </Svg>
            </View>
            <View style={styles.rowTextCol}>
              <Text style={[styles.rowTitle, { color: inkText }]}>Agregar hijo</Text>
              <Text style={[styles.rowSub, { color: textMuted }]}>Sin límite de perfiles</Text>
            </View>
            <Feather name="chevron-right" size={18} color={textMuted} />
          </Pressable>
        </View>

        {/* SECCIÓN 2: CUENTA */}
        <View style={styles.sectionHeaderWrap}>
          <Text style={[styles.sectionLabel, { color: textMuted }]}>Cuenta</Text>
        </View>

        <View style={[styles.rowsContainer, { backgroundColor: cardBg, borderColor }]}>
          {/* Datos del tutor */}
          <Pressable
            style={[styles.rowItem, { borderBottomColor: borderColor, borderBottomWidth: 1 }]}
            onPress={() => AppAlert.alert('Tutor', `${activeUser.name} · ${activeUser.email}`)}
          >
            <View style={[styles.iconBox, { backgroundColor: inputBg }]}>
              <UserSvgIcon size={18} color={primaryBlue} />
            </View>
            <View style={styles.rowTextCol}>
              <Text style={[styles.rowTitle, { color: inkText }]}>{activeUser.name}</Text>
              <Text style={[styles.rowSub, { color: textMuted }]}>
                {activeUser.email} · {activeUser.country}
              </Text>
            </View>
            <Feather name="chevron-right" size={18} color={textMuted} />
          </Pressable>

          {/* Configuración */}
          <Pressable
            testID="btn-go-settings"
            style={[styles.rowItem, { borderBottomColor: borderColor, borderBottomWidth: 1 }]}
            onPress={() => setViewMode('settings')}
          >
            <View style={[styles.iconBox, { backgroundColor: inputBg }]}>
              <Feather name="settings" size={18} color={primaryBlue} />
            </View>
            <View style={styles.rowTextCol}>
              <Text style={[styles.rowTitle, { color: inkText }]}>Configuración</Text>
              <Text style={[styles.rowSub, { color: textMuted }]}>Temas claro y oscuro, alertas y preferencias</Text>
            </View>
            <Feather name="chevron-right" size={18} color={textMuted} />
          </Pressable>

          {/* Recordatorios */}
          <Pressable
            testID="btn-go-reminders"
            style={[styles.rowItem, { borderBottomColor: borderColor, borderBottomWidth: 1 }]}
            onPress={() => setViewMode('reminders')}
          >
            <View style={[styles.iconBox, { backgroundColor: inputBg }]}>
              <BellSvgIcon size={18} color={primaryBlue} />
            </View>
            <View style={styles.rowTextCol}>
              <Text style={[styles.rowTitle, { color: inkText }]}>Recordatorios</Text>
              <Text style={[styles.rowSub, { color: textMuted }]}>
                Ver avisos programados
              </Text>
            </View>
            <Feather name="chevron-right" size={18} color={textMuted} />
          </Pressable>

          {/* Privacidad y datos */}
          <Pressable
            testID="btn-go-privacy"
            style={styles.rowItem}
            onPress={() => setViewMode('privacy')}
          >
            <View style={[styles.iconBox, { backgroundColor: inputBg }]}>
              <LockSvgIcon size={18} color={primaryBlue} />
            </View>
            <View style={styles.rowTextCol}>
              <Text style={[styles.rowTitle, { color: inkText }]}>Privacidad y datos</Text>
              <Text style={[styles.rowSub, { color: textMuted }]}>Descargar o eliminar tu información</Text>
            </View>
            <Feather name="chevron-right" size={18} color={textMuted} />
          </Pressable>
        </View>

        {/* SECCIÓN 3: ACERCA DE */}
        <View style={styles.sectionHeaderWrap}>
          <Text style={[styles.sectionLabel, { color: textMuted }]}>Acerca de</Text>
        </View>

        <View style={[styles.rowsContainer, { backgroundColor: cardBg, borderColor }]}>
          <Pressable
            style={styles.rowItem}
            onPress={() => AppAlert.alert('Aclaración médica', 'La información de Creciendo tiene fines educativos y de acompañamiento orientativo. En ningún caso reemplaza el diagnóstico o tratamiento de un profesional de la salud o pediatra.')}
          >
            <View style={[styles.iconBox, { backgroundColor: inputBg }]}>
              <InfoSvgIcon size={18} color={primaryBlue} />
            </View>
            <View style={styles.rowTextCol}>
              <Text style={[styles.rowTitle, { color: inkText }]}>Aclaración médica</Text>
              <Text style={[styles.rowSub, { color: textMuted }]}>Alcance de la información de Creciendo</Text>
            </View>
            <Feather name="chevron-right" size={18} color={textMuted} />
          </Pressable>
        </View>

        {/* Botón Cerrar Sesión */}
        <Pressable
          testID="btn-signout"
          style={[styles.btnOutlined, { borderColor }]}
          onPress={() => {
            AppAlert.alert('Cerrar sesión', '¿Deseas salir de tu cuenta en este dispositivo?', [
              { text: 'Cancelar', style: 'cancel' },
              {
                text: 'Cerrar sesión',
                style: 'destructive',
                onPress: () => onSignOut && onSignOut(),
              },
            ]);
          }}
        >
          <Text style={[styles.btnOutlinedText, { color: inkText }]}>Cerrar sesión</Text>
        </Pressable>

        {/* Footer con versión */}
        <Text style={[styles.buildFooterText, { color: textMuted }]}>{appVersionLabel()}</Text>
      </ScrollView>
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
    paddingBottom: 12,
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
  spacer: {
    flex: 1,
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
  sectionHeaderWrap: {
    marginTop: 6,
    marginBottom: -4,
    paddingHorizontal: 2,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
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
  avatarSm: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarSmImage: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1.5,
    borderColor: '#38BDF8',
  },
  avatarSmText: {
    color: '#0B0F17',
    fontSize: 14,
    fontWeight: '800',
  },
  avatarXl: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarXlImage: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: '#38BDF8',
  },
  avatarXlText: {
    color: '#0B0F17',
    fontSize: 26,
    fontWeight: '800',
  },
  heroCenterCol: {
    alignItems: 'center',
    gap: 6,
    paddingVertical: 12,
  },
  heroBigTitle: {
    fontSize: 22,
    fontWeight: '800',
  },
  heroAgeSub: {
    fontSize: 13.5,
    fontWeight: '700',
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
  miniboardBox: {
    flexDirection: 'row',
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    justifyContent: 'space-between',
  },
  metricCol: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  metricVal: {
    fontSize: 20,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  metricLbl: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  btnOutlined: {
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  btnOutlinedText: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  buildFooterText: {
    fontSize: 11,
    fontFamily: 'monospace',
    textAlign: 'center',
    marginTop: 2,
  },
  cardFlatPrivacy: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
  },
  iconBoxSm: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  privacyTextCol: {
    flex: 1,
    gap: 4,
  },
  privacyTitle: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  privacySub: {
    fontSize: 12,
    lineHeight: 17,
  },
  cardDanger: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1.5,
    gap: 10,
    marginTop: 4,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardHeaderLabel: {
    fontSize: 13.5,
    fontWeight: '800',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  dangerDescription: {
    fontSize: 13,
    lineHeight: 18,
  },
  fieldGroup: {
    gap: 6,
    marginTop: 2,
  },
  fieldLabel: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  inputBox: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    height: 44,
    justifyContent: 'center',
  },
  textInputFull: {
    fontSize: 14,
    fontWeight: '700',
    paddingVertical: 0,
  },
  btnDangerSolid: {
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  btnDangerSolidText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '800',
  },
  emptyChildrenBox: {
    paddingVertical: 18,
    paddingHorizontal: 16,
    alignItems: 'center',
    gap: 6,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  emptyChildrenTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  emptyChildrenSub: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 16,
  },
  reminderCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 4,
    marginBottom: 6,
  },
  reminderHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  reminderIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reminderTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  reminderSub: {
    fontSize: 12,
    marginTop: 1,
  },
  reminderQuoteBox: {
    marginTop: 10,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  reminderQuoteText: {
    fontSize: 13,
    fontStyle: 'italic',
    lineHeight: 18,
  },
  footerNotice: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 16,
  },
  editBadgeCircle: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  editAvatarSection: {
    alignItems: 'center',
    marginVertical: 16,
  },
  avatarPickWrapper: {
    position: 'relative',
  },
  avatarCameraBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  changePhotoText: {
    fontSize: 14,
    fontWeight: '600',
  },
  editInputCard: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 12,
  },
  editTextInput: {
    fontSize: 15,
    padding: 0,
  },
  editTextInputMulti: {
    fontSize: 15,
    minHeight: 64,
    textAlignVertical: 'top',
    padding: 0,
  },
  bloodTypesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  bloodTypePill: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
  },
  bloodTypePillText: {
    fontSize: 13,
  },
  birthMeasRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  birthMeasCol: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
    alignItems: 'center',
  },
  birthMeasLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 4,
  },
  birthMeasInput: {
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
    width: '100%',
    padding: 0,
  },
  saveBadgeBtn: {
    height: 34,
    paddingHorizontal: 16,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#38BDF8',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  saveBadgeText: {
    color: '#0B0F17',
    fontSize: 13,
    fontWeight: '700',
  },
  btnPrimarySolid: {
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#38BDF8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 3,
  },
  btnPrimarySolidText: {
    color: '#0B0F17',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  silentModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'flex-end',
  },
  silentModalContent: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 36,
    borderWidth: 1,
  },
  silentModalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  silentModalTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  silentModalSub: {
    fontSize: 13,
    lineHeight: 18,
    maxWidth: '90%',
  },
  stepperSectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 6,
    marginBottom: 10,
  },
  presetWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  presetChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  presetChipText: {
    fontSize: 12,
  },
  steppersContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 14,
  },
  stepperCard: {
    flex: 1,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
  },
  stepperLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  stepperBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
  },
  stepperValText: {
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  previewRangeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
  },
  previewRangeText: {
    fontSize: 13,
    fontWeight: '600',
  },
  policyLinkTouch: {
    paddingVertical: 2,
    marginTop: 2,
  },
  policyLinkText: {
    fontSize: 12,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  accordionCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  accordionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  accordionTitleArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  accordionTextCol: {
    flex: 1,
    gap: 2,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  countBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  countBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  accordionActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  accordionIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accordionChevronBtn: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accordionBody: {
    padding: 12,
    gap: 8,
  },
  deleteModeBanner: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 4,
  },
  deleteModeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyAccordionBox: {
    alignItems: 'center',
    paddingVertical: 14,
    gap: 10,
  },
  emptyAccordionText: {
    fontSize: 12.5,
    textAlign: 'center',
  },
  addFirstBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  addFirstBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  itemsListContainer: {
    gap: 6,
  },
  itemRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  checkCircleWrapper: {
    marginRight: 2,
  },
  checkCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#9CA3AF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemText: {
    flex: 1,
    fontSize: 13.5,
    lineHeight: 18,
  },
  deleteActionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(239, 68, 68, 0.2)',
  },
  cancelDeleteBtn: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelDeleteBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  confirmDeleteBtn: {
    flex: 2,
    height: 40,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  confirmDeleteBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});

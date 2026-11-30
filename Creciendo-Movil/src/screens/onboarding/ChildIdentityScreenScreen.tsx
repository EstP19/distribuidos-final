import { DialogAwareModal } from '@/ui/app-dialog';
import { AppAlert } from '@/ui/app-dialog-store';
import React, { useState, useMemo, useRef } from 'react';
import {
  StyleSheet,
  View as RNView,
  TouchableOpacity,
  ScrollView,
  TextInput,
  type TextInputInstance,
  Platform,
  Image,
  Pressable,
  Keyboard,
  KeyboardAvoidingView,
  InputAccessoryView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { CreciendoDatePickerModal, Text } from '../../ui';
import { OnboardingProgress } from '../../modules/onboarding/components/OnboardingScreenFrame';

export interface ChildIdentityScreenScreenProps {
  identityOnly?: boolean;
  step?: number;
  progressPercent?: number;
  initialChildName?: string;
  initialFamilyNames?: string;
  initialPreferredName?: string;
  initialBirthDate?: string;
  initialSex?: 'female' | 'male';
  initialAvatarUri?: string | null;
  onSubmitChildName?: (name: string) => void;
  onSubmitChildIdentity?: (identity: { givenNames: string; familyNames?: string | null; preferredName?: string | null }) => void;
  onSubmit?: (data: {
    name: string;
    birthDate: string;
    sex: 'female' | 'male';
    birthWeight?: number;
    birthLength?: number;
    headCircumference?: number;
    bloodType?: string;
    allergies?: string[];
    history?: string[];
    avatarUri?: string;
  }) => Promise<void>;
  onContinue?: () => void;
  onBack?: () => void;
}

export const ChildIdentityScreenScreen: React.FC<ChildIdentityScreenScreenProps> = ({
  identityOnly = false,
  step,
  progressPercent,
  initialChildName = '',
  initialFamilyNames = '',
  initialPreferredName = '',
  initialBirthDate = '',
  initialSex = 'female',
  initialAvatarUri = null,
  onSubmitChildName,
  onSubmitChildIdentity,
  onSubmit,
  onContinue,
  onBack,
}) => {
  const [name, setName] = useState(initialChildName);
  const [familyNames, setFamilyNames] = useState(initialFamilyNames);
  const [preferredName, setPreferredName] = useState(initialPreferredName);
  const [birthDate, setBirthDate] = useState(initialBirthDate);
  const [sex, setSex] = useState<'female' | 'male'>(initialSex);
  const [avatarUri, setAvatarUri] = useState<string | null>(initialAvatarUri);

  // Photo options modal
  const [showPhotoModal, setShowPhotoModal] = useState(false);

  // Date Picker state
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [iosTempDate, setIosTempDate] = useState<Date>(() => {
    const p = initialBirthDate ? initialBirthDate.split('-') : [];
    return p.length === 3 ? new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10)) : new Date();
  });

  // Optional birth data modal
  const [showBirthDataModal, setShowBirthDataModal] = useState(false);
  const [birthWeight, setBirthWeight] = useState('');
  const [birthLength, setBirthLength] = useState('');
  const [headCircumference, setHeadCircumference] = useState('');
  const birthWeightRef = useRef<TextInputInstance>(null);
  const birthLengthRef = useRef<TextInputInstance>(null);
  const headCircumferenceRef = useRef<TextInputInstance>(null);
  const birthAccessoryId = 'birthDataModalAccessory';

  // Optional health data modal
  const [showHealthModal, setShowHealthModal] = useState(false);
  const [bloodType, setBloodType] = useState('');
  const [allergiesList, setAllergiesList] = useState<string[]>([]);
  const [historyList, setHistoryList] = useState<string[]>([]);
  const [newAllergyInput, setNewAllergyInput] = useState('');
  const [newHistoryInput, setNewHistoryInput] = useState('');
  const allergiesRef = useRef<TextInputInstance>(null);
  const historyRef = useRef<TextInputInstance>(null);
  const healthAccessoryId = 'healthDataModalAccessory';

  const [loading, setLoading] = useState(false);

  const handleAddAllergy = () => {
    const trimmed = newAllergyInput.trim();
    if (!trimmed) return;
    if (!allergiesList.includes(trimmed)) {
      setAllergiesList((prev) => [...prev, trimmed]);
    }
    setNewAllergyInput('');
  };

  const handleRemoveAllergy = (itemToRemove: string) => {
    setAllergiesList((prev) => prev.filter((item) => item !== itemToRemove));
  };

  const handleAddHistory = () => {
    const trimmed = newHistoryInput.trim();
    if (!trimmed) return;
    if (!historyList.includes(trimmed)) {
      setHistoryList((prev) => [...prev, trimmed]);
    }
    setNewHistoryInput('');
  };

  const handleRemoveHistory = (itemToRemove: string) => {
    setHistoryList((prev) => prev.filter((item) => item !== itemToRemove));
  };

  // Dynamic age calculation: e.g. "Esteban tiene 6 meses y 13 días"
  const ageHint = useMemo(() => {
    if (!birthDate) return 'Ingresa la fecha de nacimiento';
    try {
      const parts = birthDate.split('-');
      if (parts.length !== 3) return 'Ingresa la fecha de nacimiento';
      const birth = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
      const now = new Date();
      if (isNaN(birth.getTime()) || birth > now) {
        return `${name.trim() || 'El bebé'} recién nacido`;
      }

      let years = now.getFullYear() - birth.getFullYear();
      let months = now.getMonth() - birth.getMonth();
      let days = now.getDate() - birth.getDate();

      if (days < 0) {
        months -= 1;
        const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
        days += prevMonth.getDate();
      }
      if (months < 0) {
        years -= 1;
        months += 12;
      }

      const displayName = name.trim() || 'El bebé';
      if (years > 0) {
        return `${displayName} tiene ${years} ${years === 1 ? 'año' : 'años'} y ${months} ${months === 1 ? 'mes' : 'meses'}`;
      }
      if (months > 0) {
        return `${displayName} tiene ${months} ${months === 1 ? 'mes' : 'meses'} y ${days} ${days === 1 ? 'día' : 'días'}`;
      }
      return `${displayName} tiene ${days} ${days === 1 ? 'día' : 'días'}`;
    } catch {
      return 'Ingresa la fecha de nacimiento';
    }
  }, [birthDate, name]);

  const formattedDateDisplay = useMemo(() => {
    if (!birthDate) return 'Seleccionar fecha de nacimiento';
    try {
      const parts = birthDate.split('-');
      if (parts.length === 3) {
        const year = parts[0];
        const monthIndex = parseInt(parts[1], 10) - 1;
        const day = parseInt(parts[2], 10);
        const monthNames = [
          'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
          'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
        ];
        return `${day} de ${monthNames[monthIndex] || 'febrero'} de ${year}`;
      }
    } catch { }
    return 'Seleccionar fecha de nacimiento';
  }, [birthDate]);

  const handlePickFromGallery = async () => {
    setShowPhotoModal(false);
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        AppAlert.alert('Permiso necesario', 'Se requiere acceso a la galería para seleccionar una foto.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });
      if (!result.canceled && result.assets && result.assets.length > 0) {
        setAvatarUri(result.assets[0].uri);
      }
    } catch (err: any) {
      console.warn('[ImagePicker] Error:', err);
    }
  };

  const handleTakePhoto = async () => {
    setShowPhotoModal(false);
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        AppAlert.alert('Permiso necesario', 'Se requiere permiso para usar la cámara.');
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      });
      if (!result.canceled && result.assets && result.assets.length > 0) {
        setAvatarUri(result.assets[0].uri);
      }
    } catch (err: any) {
      console.warn('[Camera] Error:', err);
    }
  };

  const handleDeletePhoto = () => {
    setAvatarUri(null);
    setShowPhotoModal(false);
  };

  const confirmBirthDate = (date: Date) => {
    setShowDatePicker(false);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    setBirthDate(`${year}-${month}-${day}`);
  };

  const handleDateChange = (_event: DateTimePickerEvent, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      if (selectedDate) confirmBirthDate(selectedDate);
      else setShowDatePicker(false);
    } else if (selectedDate) {
      setIosTempDate(selectedDate);
    }
  };

  const handleContinue = async () => {
    if (!name.trim()) return;
    if (onSubmit && !birthDate) { AppAlert.alert('Fecha de nacimiento requerida', 'Selecciona la fecha de nacimiento antes de continuar.'); return; }
    setLoading(true);
    try {
      onSubmitChildName?.(name.trim());
      onSubmitChildIdentity?.({
        givenNames: name.trim(),
        familyNames: familyNames.trim() || null,
        preferredName: preferredName.trim() || null,
      });
      if (onSubmit) {
        await onSubmit({
          name: name.trim(),
          birthDate,
          sex,
          birthWeight: birthWeight ? parseFloat(birthWeight) : undefined,
          birthLength: birthLength ? parseFloat(birthLength) : undefined,
          headCircumference: headCircumference ? parseFloat(headCircumference) : undefined,
          bloodType: bloodType || undefined,
          allergies: allergiesList.length > 0 ? allergiesList : undefined,
          history: historyList.length > 0 ? historyList : undefined,
          avatarUri: avatarUri || undefined,
        });
      }
      onContinue?.();
    } catch {
      AppAlert.alert('No se pudo guardar', 'Los datos siguen en el formulario. Intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  const currentDateObj = useMemo(() => {
    try {
      const parts = birthDate.split('-');
      if (parts.length === 3) {
        return new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10));
      }
    } catch { }
    return new Date();
  }, [birthDate]);

  return (
    <SafeAreaView style={styles.safeArea} testID="child-identity-screen">
      {/* App Bar */}
      <RNView style={styles.appBar}>
        <TouchableOpacity
          style={styles.iconBtn}
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel="Atrás"
        >
          <Feather name="chevron-left" size={24} color="#0F172A" />
        </TouchableOpacity>
        <Text style={styles.appBarTitle}>{identityOnly ? 'Datos del niño' : 'Agrega a tu primer hijo'}</Text>
        <RNView style={styles.appBarSpacer} />
      </RNView>

      {identityOnly && <OnboardingProgress step={step ?? 2} progressPercent={progressPercent ?? 50} />}

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Avatar area */}
        {!identityOnly && <RNView style={styles.avatarContainer}>
          <TouchableOpacity
            style={avatarUri ? styles.avatarBtnWithImage : styles.dashedAvatarBtn}
            activeOpacity={0.8}
            onPress={() => setShowPhotoModal(true)}
            accessibilityLabel="Foto del niño"
            testID="avatar-picker-button"
          >
            {avatarUri ? (
              <RNView style={styles.avatarWrapper}>
                <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
                <RNView style={styles.avatarEditBadge}>
                  <Feather name="edit-2" size={13} color="#FFFFFF" />
                </RNView>
              </RNView>
            ) : (
              <Feather name="camera" size={24} color="#0284C7" />
            )}
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setShowPhotoModal(true)} activeOpacity={0.7}>
            <Text style={styles.avatarSubtitle}>
              {avatarUri ? 'Cambiar o eliminar foto' : 'Foto opcional'}
            </Text>
          </TouchableOpacity>
        </RNView>}

        {/* Field: Nombre * */}
        <RNView style={styles.field}>
          <Text style={styles.fieldLabel}>Nombre *</Text>
          <RNView style={styles.inputBox}>
            <TextInput
              testID="child-name-input"
              value={name}
              onChangeText={setName}
              placeholder="Ej. Martina"
              placeholderTextColor="#94A3B8"
              style={styles.textInput}
              autoCapitalize="words"
              maxLength={120}
              accessibilityLabel="Nombre del niño"
            />
          </RNView>
        </RNView>

        <RNView style={styles.field}>
          <Text style={styles.fieldLabel}>Apellidos (opcional)</Text>
          <RNView style={styles.inputBox}>
            <TextInput testID="child-family-names-input" value={familyNames} onChangeText={setFamilyNames}
              placeholder="Ej. García López" placeholderTextColor="#94A3B8" style={styles.textInput}
              autoCapitalize="words" maxLength={120} accessibilityLabel="Apellidos del niño" />
          </RNView>
        </RNView>
        <RNView style={styles.field}>
          <Text style={styles.fieldLabel}>Nombre preferido (opcional)</Text>
          <RNView style={styles.inputBox}>
            <TextInput testID="child-preferred-name-input" value={preferredName} onChangeText={setPreferredName}
              placeholder="Cómo prefieres que lo llamemos" placeholderTextColor="#94A3B8" style={styles.textInput}
              autoCapitalize="words" maxLength={80} accessibilityLabel="Nombre preferido del niño" />
          </RNView>
        </RNView>

        {!identityOnly && <>
        {/* Field: Fecha de nacimiento * */}
        <RNView style={styles.field}>
          <Text style={styles.fieldLabel}>Fecha de nacimiento *</Text>
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.inputBox}
            testID="birthdate-picker-button"
            onPress={() => {
              setIosTempDate(currentDateObj);
              setShowDatePicker(true);
            }}
          >
            <Text style={[styles.inputValue, !birthDate && { color: '#94A3B8', fontWeight: '400' }]}>
              {formattedDateDisplay}
            </Text>
            <Feather name="calendar" size={18} color="#0284C7" />
          </TouchableOpacity>
          <Text style={styles.ageHintText}>{ageHint}</Text>
        </RNView>

        {/* Android Native DatePicker */}
        {showDatePicker && Platform.OS === 'android' && (
          <DateTimePicker
            value={currentDateObj}
            mode="date"
            display="default"
            maximumDate={new Date()}
            onChange={handleDateChange}
            onDismiss={() => setShowDatePicker(false)}
          />
        )}

        {showDatePicker && Platform.OS === 'web' && (
          <CreciendoDatePickerModal
            visible
            value={currentDateObj}
            title="Fecha de nacimiento"
            maximumDate={new Date()}
            onConfirm={confirmBirthDate}
            onCancel={() => setShowDatePicker(false)}
          />
        )}

        {/* Field: Sexo * */}
        <RNView style={styles.field}>
          <Text style={styles.fieldLabel}>Sexo *</Text>
          <RNView style={styles.segmentedContainer}>
            <TouchableOpacity
              style={[styles.segmentBtn, sex === 'female' && styles.segmentBtnOn]}
              onPress={() => setSex('female')}
              activeOpacity={0.8}
            >
              <Text style={[styles.segmentText, sex === 'female' && styles.segmentTextOn]}>
                Niña
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.segmentBtn, sex === 'male' && styles.segmentBtnOn]}
              onPress={() => setSex('male')}
              activeOpacity={0.8}
            >
              <Text style={[styles.segmentText, sex === 'male' && styles.segmentTextOn]}>
                Niño
              </Text>
            </TouchableOpacity>
          </RNView>
        </RNView>

        {/* Rows: Datos del nacimiento & Salud */}
        <RNView style={styles.rowsContainer}>
          {/* Row 1: Datos del nacimiento */}
          <TouchableOpacity
            style={styles.actionRow}
            activeOpacity={0.7}
            onPress={() => setShowBirthDataModal(true)}
          >
            <RNView style={styles.rowIconBg}>
              <Feather name="plus" size={18} color="#64748B" />
            </RNView>
            <RNView style={styles.rowTextCol}>
              <Text style={styles.rowTitle}>Datos del nacimiento</Text>
              <Text style={styles.rowSubtitle}>
                {birthWeight || birthLength
                  ? `${birthWeight ? `${birthWeight} g` : ''} ${birthLength ? `${birthLength} cm` : ''}`
                  : 'Peso, talla, perímetro cefálico'}
              </Text>
            </RNView>
            <Feather name="chevron-right" size={20} color="#94A3B8" />
          </TouchableOpacity>

          {/* Row 2: Salud */}
          <TouchableOpacity
            style={styles.actionRow}
            activeOpacity={0.7}
            onPress={() => setShowHealthModal(true)}
          >
            <RNView style={styles.rowIconBg}>
              <Feather name="info" size={18} color="#64748B" />
            </RNView>
            <RNView style={styles.rowTextCol}>
              <Text style={styles.rowTitle}>Salud</Text>
              <Text style={styles.rowSubtitle}>
                {bloodType || allergiesList.length > 0 || historyList.length > 0
                  ? [
                      bloodType ? `Tipo ${bloodType}` : null,
                      allergiesList.length > 0 ? `${allergiesList.length} ${allergiesList.length === 1 ? 'alergia' : 'alergias'}` : null,
                      historyList.length > 0 ? `${historyList.length} ${historyList.length === 1 ? 'antecedente' : 'antecedentes'}` : null,
                    ].filter(Boolean).join(' • ')
                  : 'Tipo de sangre, alergias, antecedentes'}
              </Text>
            </RNView>
            <Feather name="chevron-right" size={20} color="#94A3B8" />
          </TouchableOpacity>
        </RNView>

        </>}
        {/* Continue Button */}
        <TouchableOpacity
          testID="continue-button"
          style={[styles.continueButton, (loading || !name.trim()) && { opacity: 0.6 }]}
          activeOpacity={0.85}
          onPress={handleContinue}
          disabled={loading || !name.trim()}
        >
          <Text style={styles.continueButtonText}>
            {loading ? 'Guardando...' : 'Continuar'}
          </Text>
        </TouchableOpacity>

        {/* Subtitle bottom */}
        <Text style={styles.bottomNote}>
          Podrás agregar más hijos cuando quieras.
        </Text>
      </ScrollView>

      {/* Modal: Opciones de Foto */}
      <DialogAwareModal visible={showPhotoModal} transparent animationType="fade" onRequestClose={() => setShowPhotoModal(false)}>
        <Pressable style={styles.modalOverlay} onPress={() => setShowPhotoModal(false)}>
          <Pressable style={styles.photoSheetContent} onPress={(e) => e.stopPropagation()}>
            <RNView style={styles.modalHeaderRow}>
              <Text style={styles.sheetTitle}>Foto del niño(a)</Text>
              <TouchableOpacity onPress={() => setShowPhotoModal(false)} style={styles.modalCloseBtn}>
                <Feather name="x" size={20} color="#64748B" />
              </TouchableOpacity>
            </RNView>

            <TouchableOpacity style={styles.photoOptionBtn} activeOpacity={0.7} onPress={handleTakePhoto}>
              <Feather name="camera" size={20} color="#0284C7" />
              <Text style={styles.photoOptionText}>Tomar una foto</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.photoOptionBtn} activeOpacity={0.7} onPress={handlePickFromGallery}>
              <Feather name="image" size={20} color="#0284C7" />
              <Text style={styles.photoOptionText}>Elegir de la galería</Text>
            </TouchableOpacity>

            {avatarUri ? (
              <TouchableOpacity style={[styles.photoOptionBtn, styles.deleteOptionBtn]} activeOpacity={0.7} onPress={handleDeletePhoto}>
                <Feather name="trash-2" size={20} color="#EF4444" />
                <Text style={[styles.photoOptionText, { color: '#EF4444' }]}>Eliminar foto</Text>
              </TouchableOpacity>
            ) : null}

            <TouchableOpacity style={styles.cancelSheetBtn} activeOpacity={0.8} onPress={() => setShowPhotoModal(false)}>
              <Text style={styles.cancelSheetText}>Cancelar</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </DialogAwareModal>

      {/* Modal iOS DatePicker */}
      {showDatePicker && Platform.OS === 'ios' && (
        <DialogAwareModal visible={showDatePicker} transparent animationType="slide" onRequestClose={() => setShowDatePicker(false)}>
          <Pressable style={styles.modalOverlay} onPress={() => setShowDatePicker(false)}>
            <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
              <RNView style={styles.modalHeaderRow}>
                <Text style={styles.modalTitle}>Fecha de nacimiento</Text>
                <TouchableOpacity onPress={() => setShowDatePicker(false)} style={styles.modalCloseBtn}>
                  <Feather name="x" size={20} color="#64748B" />
                </TouchableOpacity>
              </RNView>
              <DateTimePicker
                value={iosTempDate}
                mode="date"
                display="spinner"
                themeVariant="light"
                textColor="#0F172A"
                locale="es-ES"
                maximumDate={new Date()}
                onChange={handleDateChange}
              />
              <TouchableOpacity style={styles.modalDoneBtn} onPress={() => confirmBirthDate(iosTempDate)}>
                <Text style={styles.continueButtonText}>Confirmar fecha</Text>
              </TouchableOpacity>
            </Pressable>
          </Pressable>
        </DialogAwareModal>
      )}

      {/* Modal: Datos del nacimiento (con KeyboardAvoidingView, InputAccessoryView y ScrollView para iOS) */}
      <DialogAwareModal visible={showBirthDataModal} transparent animationType="slide" onRequestClose={() => setShowBirthDataModal(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardAvoidingModal}
        >
          <Pressable style={styles.modalOverlay} onPress={() => { Keyboard.dismiss(); setShowBirthDataModal(false); }}>
            <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
              <RNView style={styles.modalHeaderRow}>
                <Text style={styles.modalTitle}>Datos del nacimiento</Text>
                <TouchableOpacity
                  onPress={() => { Keyboard.dismiss(); setShowBirthDataModal(false); }}
                  style={styles.modalCloseBtn}
                  accessibilityRole="button"
                >
                  <Feather name="x" size={20} color="#64748B" />
                </TouchableOpacity>
              </RNView>

              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.modalScrollContent}
              >
                <RNView style={styles.field}>
                  <Text style={styles.fieldLabel}>Peso al nacer (gramos)</Text>
                  <RNView style={styles.inputBox}>
                    <TextInput
                      ref={birthWeightRef}
                      value={birthWeight}
                      onChangeText={setBirthWeight}
                      placeholder="Ej. 3200"
                      keyboardType="numeric"
                      returnKeyType="next"
                      inputAccessoryViewID={Platform.OS === 'ios' ? birthAccessoryId : undefined}
                      onSubmitEditing={() => birthLengthRef.current?.focus()}
                      style={styles.textInput}
                    />
                  </RNView>
                </RNView>
                <RNView style={styles.field}>
                  <Text style={styles.fieldLabel}>Talla al nacer (cm)</Text>
                  <RNView style={styles.inputBox}>
                    <TextInput
                      ref={birthLengthRef}
                      value={birthLength}
                      onChangeText={setBirthLength}
                      placeholder="Ej. 50"
                      keyboardType="numeric"
                      returnKeyType="next"
                      inputAccessoryViewID={Platform.OS === 'ios' ? birthAccessoryId : undefined}
                      onSubmitEditing={() => headCircumferenceRef.current?.focus()}
                      style={styles.textInput}
                    />
                  </RNView>
                </RNView>
                <RNView style={styles.field}>
                  <Text style={styles.fieldLabel}>Perímetro cefálico (cm)</Text>
                  <RNView style={styles.inputBox}>
                    <TextInput
                      ref={headCircumferenceRef}
                      value={headCircumference}
                      onChangeText={setHeadCircumference}
                      placeholder="Ej. 35"
                      keyboardType="numeric"
                      returnKeyType="done"
                      inputAccessoryViewID={Platform.OS === 'ios' ? birthAccessoryId : undefined}
                      onSubmitEditing={() => { Keyboard.dismiss(); setShowBirthDataModal(false); }}
                      style={styles.textInput}
                    />
                  </RNView>
                </RNView>
                <TouchableOpacity
                  style={styles.modalDoneBtn}
                  onPress={() => { Keyboard.dismiss(); setShowBirthDataModal(false); }}
                >
                  <Text style={styles.continueButtonText}>Guardar datos</Text>
                </TouchableOpacity>
              </ScrollView>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </DialogAwareModal>

      {/* InputAccessoryView en español para modal de nacimiento en iOS */}
      {Platform.OS === 'ios' && (
        <InputAccessoryView nativeID={birthAccessoryId}>
          <RNView style={styles.accessoryBar}>
            <TouchableOpacity
              style={styles.accessoryBtn}
              onPress={() => Keyboard.dismiss()}
            >
              <Text style={styles.accessoryBtnText}>Cerrar teclado</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.accessoryBtnPrimary}
              onPress={() => {
                if (birthWeightRef.current?.isFocused?.()) {
                  birthLengthRef.current?.focus?.();
                } else if (birthLengthRef.current?.isFocused?.()) {
                  headCircumferenceRef.current?.focus?.();
                } else {
                  Keyboard.dismiss();
                }
              }}
            >
              <Text style={styles.accessoryBtnPrimaryText}>Siguiente ➔</Text>
            </TouchableOpacity>
          </RNView>
        </InputAccessoryView>
      )}

      {/* Modal: Salud (con KeyboardAvoidingView, InputAccessoryView y ScrollView para iOS) */}
      <DialogAwareModal visible={showHealthModal} transparent animationType="slide" onRequestClose={() => setShowHealthModal(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardAvoidingModal}
        >
          <Pressable style={styles.modalOverlay} onPress={() => { Keyboard.dismiss(); setShowHealthModal(false); }}>
            <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
              <RNView style={styles.modalHeaderRow}>
                <Text style={styles.modalTitle}>Información de salud</Text>
                <TouchableOpacity
                  onPress={() => { Keyboard.dismiss(); setShowHealthModal(false); }}
                  style={styles.modalCloseBtn}
                  accessibilityRole="button"
                >
                  <Feather name="x" size={20} color="#64748B" />
                </TouchableOpacity>
              </RNView>

              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.modalScrollContent}
              >
                {/* Tipo de sangre */}
                <RNView style={styles.field}>
                  <Text style={styles.fieldLabel}>Tipo de sangre</Text>
                  <RNView style={styles.bloodTypesGrid}>
                    {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bt) => {
                      const isSelected = bloodType === bt;
                      return (
                        <TouchableOpacity
                          key={bt}
                          testID={`blood-type-option-${bt}`}
                          style={[
                            styles.bloodTypePill,
                            isSelected && styles.bloodTypePillSelected,
                          ]}
                          onPress={() => {
                            setBloodType(isSelected ? '' : bt);
                          }}
                          activeOpacity={0.7}
                        >
                          <Text
                            style={[
                              styles.bloodTypePillText,
                              isSelected && styles.bloodTypePillTextSelected,
                            ]}
                          >
                            {bt}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </RNView>
                </RNView>

                {/* Alergias conocidas */}
                <RNView style={styles.field}>
                  <Text style={styles.fieldLabel}>Alergias conocidas (opcional)</Text>
                  <RNView style={styles.addInputRow}>
                    <TextInput
                      ref={allergiesRef}
                      value={newAllergyInput}
                      onChangeText={setNewAllergyInput}
                      placeholder="Ej. Proteína de leche, huevo..."
                      placeholderTextColor="#94A3B8"
                      returnKeyType="done"
                      onSubmitEditing={handleAddAllergy}
                      style={styles.textInputInRow}
                    />
                    <TouchableOpacity
                      testID="btn-add-onboarding-allergy"
                      style={[styles.addItemBtn, !newAllergyInput.trim() && { opacity: 0.5 }]}
                      onPress={handleAddAllergy}
                      disabled={!newAllergyInput.trim()}
                    >
                      <Feather name="plus" size={18} color="#FFFFFF" />
                    </TouchableOpacity>
                  </RNView>

                  {allergiesList.length > 0 ? (
                    <RNView style={styles.itemListWrap}>
                      {allergiesList.map((allergy) => (
                        <RNView key={allergy} style={styles.itemBadge}>
                          <Text style={styles.itemBadgeText}>{allergy}</Text>
                          <TouchableOpacity
                            testID={`btn-remove-allergy-${allergy}`}
                            onPress={() => handleRemoveAllergy(allergy)}
                            style={styles.itemRemoveBtn}
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                          >
                            <Feather name="x" size={14} color="#64748B" />
                          </TouchableOpacity>
                        </RNView>
                      ))}
                    </RNView>
                  ) : (
                    <Text style={styles.emptyItemsText}>Sin alergias agregadas</Text>
                  )}
                </RNView>

                {/* Antecedentes relevantes */}
                <RNView style={styles.field}>
                  <Text style={styles.fieldLabel}>Antecedentes relevantes (opcional)</Text>
                  <RNView style={styles.addInputRow}>
                    <TextInput
                      ref={historyRef}
                      value={newHistoryInput}
                      onChangeText={setNewHistoryInput}
                      placeholder="Ej. Parto prematuro, asma familiar..."
                      placeholderTextColor="#94A3B8"
                      returnKeyType="done"
                      onSubmitEditing={handleAddHistory}
                      style={styles.textInputInRow}
                    />
                    <TouchableOpacity
                      testID="btn-add-onboarding-history"
                      style={[styles.addItemBtn, !newHistoryInput.trim() && { opacity: 0.5 }]}
                      onPress={handleAddHistory}
                      disabled={!newHistoryInput.trim()}
                    >
                      <Feather name="plus" size={18} color="#FFFFFF" />
                    </TouchableOpacity>
                  </RNView>

                  {historyList.length > 0 ? (
                    <RNView style={styles.itemListWrap}>
                      {historyList.map((hist) => (
                        <RNView key={hist} style={styles.itemBadge}>
                          <Text style={styles.itemBadgeText}>{hist}</Text>
                          <TouchableOpacity
                            testID={`btn-remove-history-${hist}`}
                            onPress={() => handleRemoveHistory(hist)}
                            style={styles.itemRemoveBtn}
                            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                          >
                            <Feather name="x" size={14} color="#64748B" />
                          </TouchableOpacity>
                        </RNView>
                      ))}
                    </RNView>
                  ) : (
                    <Text style={styles.emptyItemsText}>Sin antecedentes agregados</Text>
                  )}
                </RNView>

                <TouchableOpacity
                  style={styles.modalDoneBtn}
                  onPress={() => { Keyboard.dismiss(); setShowHealthModal(false); }}
                >
                  <Text style={styles.continueButtonText}>Guardar datos</Text>
                </TouchableOpacity>
              </ScrollView>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </DialogAwareModal>

      {/* InputAccessoryView en español para modal de salud en iOS */}
      {Platform.OS === 'ios' && (
        <InputAccessoryView nativeID={healthAccessoryId}>
          <RNView style={styles.accessoryBar}>
            <TouchableOpacity
              style={styles.accessoryBtn}
              onPress={() => Keyboard.dismiss()}
            >
              <Text style={styles.accessoryBtnText}>Cerrar teclado</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.accessoryBtnPrimary}
              onPress={() => Keyboard.dismiss()}
            >
              <Text style={styles.accessoryBtnPrimaryText}>Listo ✓</Text>
            </TouchableOpacity>
          </RNView>
        </InputAccessoryView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  appBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appBarTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
  appBarSpacer: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 14,
    paddingBottom: 36,
    gap: 16,
  },
  avatarContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 6,
    paddingBottom: 2,
    gap: 6,
  },
  dashedAvatarBtn: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#E0F2FE',
    borderWidth: 2,
    borderColor: '#38BDF8',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarBtnWithImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarWrapper: {
    position: 'relative',
    width: 80,
    height: 80,
  },
  avatarImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: '#0284C7',
  },
  avatarEditBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#0284C7',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  avatarSubtitle: {
    fontSize: 13,
    color: '#0284C7',
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 2,
    marginBottom: 4,
  },
  field: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
  },
  inputBox: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    color: '#0F172A',
    height: '100%',
  },
  inputValue: {
    fontSize: 14,
    color: '#0F172A',
    fontWeight: '500',
  },
  ageHintText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0284C7',
    marginTop: 2,
  },
  segmentedContainer: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 3,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    height: 38,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentBtnOn: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748B',
  },
  segmentTextOn: {
    color: '#0284C7',
    fontWeight: '700',
  },
  rowsContainer: {
    marginTop: 2,
    gap: 10,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    gap: 12,
  },
  rowIconBg: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTextCol: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
  },
  rowSubtitle: {
    fontSize: 12,
    color: '#64748B',
  },
  continueButton: {
    height: 50,
    borderRadius: 14,
    backgroundColor: '#0284C7',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  continueButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  bottomNote: {
    textAlign: 'center',
    fontSize: 13,
    color: '#64748B',
    marginTop: -4,
  },
  keyboardAvoidingModal: {
    flex: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    justifyContent: 'flex-end',
  },
  photoSheetContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: Platform.OS === 'ios' ? 36 : 24,
    gap: 12,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
  photoOptionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    gap: 14,
  },
  deleteOptionBtn: {
    backgroundColor: '#FEF2F2',
  },
  photoOptionText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1E293B',
  },
  cancelSheetBtn: {
    height: 48,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  cancelSheetText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#64748B',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: Platform.OS === 'ios' ? 36 : 24,
    maxHeight: Platform.OS === 'ios' ? '82%' : '88%',
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    marginBottom: 4,
  },
  modalCloseBtn: {
    padding: 6,
    borderRadius: 8,
  },
  modalScrollContent: {
    gap: 14,
    paddingTop: 8,
    paddingBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
  modalDoneBtn: {
    height: 48,
    borderRadius: 12,
    backgroundColor: '#0284C7',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  accessoryBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#F8FAFC',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  accessoryBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  accessoryBtnText: {
    fontSize: 14,
    color: '#64748B',
    fontWeight: '600',
  },
  accessoryBtnPrimary: {
    backgroundColor: '#0284C7',
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  accessoryBtnPrimaryText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  bloodTypesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  bloodTypePill: {
    flexGrow: 1,
    minWidth: '22%',
    height: 42,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  bloodTypePillSelected: {
    backgroundColor: '#0284C7',
    borderColor: '#0284C7',
  },
  bloodTypePillText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
  },
  bloodTypePillTextSelected: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  addInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  textInputInRow: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 14,
    fontSize: 14,
    color: '#0F172A',
  },
  addItemBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#0284C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemListWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  itemBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E0F2FE',
    borderColor: '#BAE6FD',
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 5,
    paddingLeft: 10,
    paddingRight: 6,
    gap: 6,
  },
  itemBadgeText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0369A1',
  },
  itemRemoveBtn: {
    padding: 2,
    borderRadius: 4,
  },
  emptyItemsText: {
    fontSize: 12,
    color: '#94A3B8',
    fontStyle: 'italic',
    marginTop: 2,
  },
});


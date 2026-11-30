import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import Svg, { Path, Rect, Circle } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useCreciendoTheme } from '../../ui/semantic-theme';

export interface AddChildFormData {
  givenNames: string;
  familyNames?: string;
  birthDate: string; // YYYY-MM-DD
  gender: 'female' | 'male';
  birthWeightKg?: number;
  birthHeightCm?: number;
  birthHeadCm?: number;
  bloodType?: string;
  allergies?: string;
  history?: string;
}

export interface ExactAddChildScreenProps {
  isFirstChild?: boolean;
  onBack: () => void;
  onSubmit: (data: AddChildFormData) => Promise<void>;
  loading?: boolean;
}

function useSafeInsets() {
  try {
    return useSafeAreaInsets();
  } catch {
    return { top: 0, bottom: 0, left: 0, right: 0 };
  }
}

// Icono Cámara
function CameraSvgIcon({ size = 24, color = '#38BDF8' }: { size?: number; color?: string }) {
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <Path d="M3.8 8.2h3.1l1.5-2.2h7.2l1.5 2.2h3.1a1.3 1.3 0 0 1 1.3 1.3v8.7a1.3 1.3 0 0 1-1.3 1.3H3.8a1.3 1.3 0 0 1-1.3-1.3V9.5a1.3 1.3 0 0 1 1.3-1.3z" />
      <Circle cx="12" cy="13.6" r="3.4" />
    </Svg>
  );
}

// Icono Calendario
function CalendarSvgIcon({ size = 20, color = '#38BDF8' }: { size?: number; color?: string }) {
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <Rect x="3.4" y="5.2" width="17.2" height="15.4" rx="2.4" />
      <Path d="M3.4 10.1h17.2M8.2 3v4.2M15.8 3v4.2" />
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

export function ExactAddChildScreen({
  isFirstChild = false,
  onBack,
  onSubmit,
  loading = false,
}: ExactAddChildScreenProps): React.JSX.Element {
  const theme = useCreciendoTheme();
  const insets = useSafeInsets();

  // Form states
  const [givenNames, setGivenNames] = useState('');
  const [birthDate, setBirthDate] = useState('2026-02-19');
  const [gender, setGender] = useState<'female' | 'male'>('female');

  // Accordion / Collapsible sections
  const [showBirthDetails, setShowBirthDetails] = useState(false);
  const [birthWeight, setBirthWeight] = useState('3.4');
  const [birthHeight, setBirthHeight] = useState('49');
  const [birthHead, setBirthHead] = useState('34');

  const [showHealthDetails, setShowHealthDetails] = useState(false);
  const [bloodType, setBloodType] = useState('O+');
  const [allergiesList, setAllergiesList] = useState<string[]>([]);
  const [historyList, setHistoryList] = useState<string[]>([]);
  const [newAllergyInput, setNewAllergyInput] = useState('');
  const [newHistoryInput, setNewHistoryInput] = useState('');

  const [errorMsg, setErrorMsg] = useState('');

  const handleAddAllergy = () => {
    const trimmed = newAllergyInput.trim();
    if (!trimmed) return;
    if (!allergiesList.includes(trimmed)) {
      setAllergiesList((prev) => [...prev, trimmed]);
    }
    setNewAllergyInput('');
  };

  const handleRemoveAllergy = (item: string) => {
    setAllergiesList((prev) => prev.filter((i) => i !== item));
  };

  const handleAddHistory = () => {
    const trimmed = newHistoryInput.trim();
    if (!trimmed) return;
    if (!historyList.includes(trimmed)) {
      setHistoryList((prev) => [...prev, trimmed]);
    }
    setNewHistoryInput('');
  };

  const handleRemoveHistory = (item: string) => {
    setHistoryList((prev) => prev.filter((i) => i !== item));
  };

  // Color tokens
  const primaryBlue = '#38BDF8';
  const cardBg = theme.surface;
  const inputBg = theme.inputBackground;
  const borderColor = theme.cardBorder;
  const textMuted = theme.textMuted;
  const inkText = theme.textPrimary;

  // Safe area
  const safeTopPadding = Math.max(insets.top > 0 ? insets.top + 6 : 16, 20);
  const safeBottomPadding = (insets.bottom || 16) + 24;

  // Dynamic Age Calculation Hint
  const ageHint = useMemo(() => {
    if (!birthDate) return '';
    try {
      const parts = birthDate.split('-');
      if (parts.length === 3) {
        const y = parseInt(parts[0], 10);
        const m = parseInt(parts[1], 10) - 1;
        const d = parseInt(parts[2], 10);
        const bDate = new Date(y, m, d);
        const now = new Date();
        const diffMs = now.getTime() - bDate.getTime();
        if (diffMs < 0) return 'Fecha futura';
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        const months = Math.floor(diffDays / 30.4375);
        const daysRem = Math.floor(diffDays % 30.4375);

        const childLabel = givenNames.trim() || 'Tu bebé';
        if (months >= 12) {
          const yrs = Math.floor(months / 12);
          const mRem = months % 12;
          return `${childLabel} tiene ${yrs} ${yrs === 1 ? 'año' : 'años'}${mRem > 0 ? ` y ${mRem} meses` : ''}`;
        }
        if (months > 0) {
          return `${childLabel} tiene ${months} ${months === 1 ? 'mes' : 'meses'}${daysRem > 0 ? ` y ${daysRem} días` : ''}`;
        }
        return `${childLabel} tiene ${diffDays} días`;
      }
    } catch {}
    return '';
  }, [birthDate, givenNames]);

  const handleSave = async () => {
    if (!givenNames.trim()) {
      setErrorMsg('Por favor ingresa el nombre de tu hijo.');
      return;
    }
    if (!birthDate.trim()) {
      setErrorMsg('Por favor indica la fecha de nacimiento.');
      return;
    }

    setErrorMsg('');
    await onSubmit({
      givenNames: givenNames.trim(),
      birthDate: birthDate.trim(),
      gender,
      birthWeightKg: birthWeight ? parseFloat(birthWeight.replace(',', '.')) : undefined,
      birthHeightCm: birthHeight ? parseFloat(birthHeight.replace(',', '.')) : undefined,
      birthHeadCm: birthHead ? parseFloat(birthHead.replace(',', '.')) : undefined,
      bloodType,
      allergies: allergiesList.length > 0 ? allergiesList.join(', ') : undefined,
      history: historyList.length > 0 ? historyList.join(', ') : undefined,
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* AppBar con Safe Area y Botón Regresar */}
      <View style={[styles.appBar, { borderBottomColor: borderColor, paddingTop: safeTopPadding }]}>
        <Pressable
          testID="btn-back-add-child"
          style={styles.iconBtnGhost}
          onPress={onBack}
          accessibilityLabel="Atrás"
        >
          <Svg viewBox="0 0 24 24" width={24} height={24} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <Path d="M15.5 5 8.5 12l7 7" stroke={primaryBlue} />
          </Svg>
        </Pressable>
        <View style={styles.appBarTitleGroup}>
          <Text style={[styles.appBarTitle, { color: inkText }]}>
            {isFirstChild ? 'Agrega a tu primer hijo' : 'Agregar hijo'}
          </Text>
        </View>
        <View style={styles.spacer} />
      </View>

      <ScrollView
        style={styles.scrollContent}
        contentContainerStyle={[styles.scrollInner, { paddingBottom: safeBottomPadding }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Foto Opcional Circular */}
        <View style={styles.photoCenterBox}>
          <Pressable
            testID="btn-select-photo"
            style={[styles.avatarDashed, { backgroundColor: 'rgba(56, 189, 248, 0.12)', borderColor: primaryBlue }]}
          >
            <CameraSvgIcon size={26} color={primaryBlue} />
          </Pressable>
          <Text style={[styles.photoSubText, { color: textMuted }]}>Foto opcional</Text>
        </View>

        {errorMsg ? (
          <View style={styles.errorAlert}>
            <Text style={styles.errorAlertText}>{errorMsg}</Text>
          </View>
        ) : null}

        {/* Campo: Nombre * */}
        <View style={styles.fieldWrap}>
          <Text style={[styles.fieldLabel, { color: inkText }]}>Nombre *</Text>
          <View style={[styles.inputBox, { backgroundColor: cardBg, borderColor }]}>
            <TextInput
              testID="input-child-name"
              style={[styles.textInput, { color: inkText }]}
              placeholder="Ej. Martina"
              placeholderTextColor={textMuted}
              value={givenNames}
              onChangeText={setGivenNames}
            />
          </View>
        </View>

        {/* Campo: Fecha de nacimiento * */}
        <View style={styles.fieldWrap}>
          <Text style={[styles.fieldLabel, { color: inkText }]}>Fecha de nacimiento *</Text>
          <View style={[styles.inputBox, { backgroundColor: cardBg, borderColor, flexDirection: 'row', alignItems: 'center' }]}>
            <TextInput
              testID="input-child-birthdate"
              style={[styles.textInput, { color: inkText, flex: 1 }]}
              placeholder="AAAA-MM-DD"
              placeholderTextColor={textMuted}
              value={birthDate}
              onChangeText={setBirthDate}
            />
            <CalendarSvgIcon size={20} color={primaryBlue} />
          </View>
          {ageHint ? (
            <Text style={[styles.hintAge, { color: primaryBlue }]}>{ageHint}</Text>
          ) : null}
        </View>

        {/* Campo: Sexo * (Segmented Control) */}
        <View style={styles.fieldWrap}>
          <Text style={[styles.fieldLabel, { color: inkText }]}>Sexo *</Text>
          <View style={[styles.segmentedWrap, { backgroundColor: inputBg, borderColor }]}>
            <Pressable
              testID="seg-female"
              style={[
                styles.segItem,
                gender === 'female' && [styles.segItemActive, { backgroundColor: primaryBlue }],
              ]}
              onPress={() => setGender('female')}
            >
              <Text
                style={[
                  styles.segText,
                  gender === 'female' ? styles.segTextActive : { color: textMuted },
                ]}
              >
                Niña
              </Text>
            </Pressable>

            <Pressable
              testID="seg-male"
              style={[
                styles.segItem,
                gender === 'male' && [styles.segItemActive, { backgroundColor: primaryBlue }],
              ]}
              onPress={() => setGender('male')}
            >
              <Text
                style={[
                  styles.segText,
                  gender === 'male' ? styles.segTextActive : { color: textMuted },
                ]}
              >
                Niño
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Sección Opcional 1: Datos del Nacimiento */}
        <View style={[styles.rowsContainer, { backgroundColor: cardBg, borderColor, marginTop: 4 }]}>
          <Pressable
            testID="toggle-birth-details"
            style={styles.rowItem}
            onPress={() => setShowBirthDetails(!showBirthDetails)}
          >
            <View style={[styles.iconBox, { backgroundColor: inputBg }]}>
              <Svg viewBox="0 0 24 24" width={18} height={18} fill="none" stroke={primaryBlue} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <Path d="M12 5.2v13.6M5.2 12h13.6" />
              </Svg>
            </View>
            <View style={styles.rowTextCol}>
              <Text style={[styles.rowTitle, { color: inkText }]}>Datos del nacimiento</Text>
              <Text style={[styles.rowSub, { color: textMuted }]}>Peso, talla, perímetro cefálico</Text>
            </View>
            <Feather
              name={showBirthDetails ? 'chevron-down' : 'chevron-right'}
              size={18}
              color={textMuted}
            />
          </Pressable>

          {showBirthDetails ? (
            <View style={[styles.expandedContent, { borderTopColor: borderColor, borderTopWidth: 1 }]}>
              <View style={styles.miniColInputs}>
                <View style={styles.miniInputGroup}>
                  <Text style={[styles.miniLabel, { color: textMuted }]}>Peso al nacer (kg)</Text>
                  <View style={[styles.inputBoxSm, { backgroundColor: inputBg, borderColor }]}>
                    <TextInput
                      style={[styles.textInputSm, { color: inkText }]}
                      value={birthWeight}
                      onChangeText={setBirthWeight}
                      keyboardType="numeric"
                      placeholder="3.4"
                      placeholderTextColor={textMuted}
                    />
                  </View>
                </View>

                <View style={styles.miniInputGroup}>
                  <Text style={[styles.miniLabel, { color: textMuted }]}>Talla al nacer (cm)</Text>
                  <View style={[styles.inputBoxSm, { backgroundColor: inputBg, borderColor }]}>
                    <TextInput
                      style={[styles.textInputSm, { color: inkText }]}
                      value={birthHeight}
                      onChangeText={setBirthHeight}
                      keyboardType="numeric"
                      placeholder="49"
                      placeholderTextColor={textMuted}
                    />
                  </View>
                </View>

                <View style={styles.miniInputGroup}>
                  <Text style={[styles.miniLabel, { color: textMuted }]}>Cefálico (cm)</Text>
                  <View style={[styles.inputBoxSm, { backgroundColor: inputBg, borderColor }]}>
                    <TextInput
                      style={[styles.textInputSm, { color: inkText }]}
                      value={birthHead}
                      onChangeText={setBirthHead}
                      keyboardType="numeric"
                      placeholder="34"
                      placeholderTextColor={textMuted}
                    />
                  </View>
                </View>
              </View>
            </View>
          ) : null}

          {/* Sección Opcional 2: Salud */}
          <Pressable
            testID="toggle-health-details"
            style={[styles.rowItem, { borderTopColor: borderColor, borderTopWidth: 1 }]}
            onPress={() => setShowHealthDetails(!showHealthDetails)}
          >
            <View style={[styles.iconBox, { backgroundColor: inputBg }]}>
              <InfoSvgIcon size={18} color={primaryBlue} />
            </View>
            <View style={styles.rowTextCol}>
              <Text style={[styles.rowTitle, { color: inkText }]}>Salud</Text>
              <Text style={[styles.rowSub, { color: textMuted }]}>Tipo de sangre, alergias, antecedentes</Text>
            </View>
            <Feather
              name={showHealthDetails ? 'chevron-down' : 'chevron-right'}
              size={18}
              color={textMuted}
            />
          </Pressable>

          {showHealthDetails ? (
            <View style={[styles.expandedContent, { borderTopColor: borderColor, borderTopWidth: 1 }]}>
              <View style={{ gap: 10 }}>
                <View>
                  <Text style={[styles.miniLabel, { color: textMuted }]}>Tipo de sangre</Text>
                  <View style={styles.bloodTypesGrid}>
                    {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bt) => {
                      const isSelected = bloodType === bt;
                      return (
                        <Pressable
                          key={bt}
                          testID={`blood-type-option-${bt}`}
                          style={[
                            styles.bloodTypePill,
                            {
                              backgroundColor: isSelected ? primaryBlue : inputBg,
                              borderColor: isSelected ? primaryBlue : borderColor,
                            },
                          ]}
                          onPress={() => setBloodType(isSelected ? '' : bt)}
                        >
                          <Text
                            style={[
                              styles.bloodTypePillText,
                              {
                                color: isSelected ? '#0B0F17' : inkText,
                                fontWeight: isSelected ? '800' : '600',
                              },
                            ]}
                          >
                            {bt}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>

                <View>
                  <Text style={[styles.miniLabel, { color: textMuted }]}>Alergias (opcional)</Text>
                  <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                    <View style={[styles.inputBoxSm, { flex: 1, backgroundColor: inputBg, borderColor }]}>
                      <TextInput
                        style={[styles.textInputSm, { color: inkText }]}
                        value={newAllergyInput}
                        onChangeText={setNewAllergyInput}
                        placeholder="Ej. Proteína de leche, huevo..."
                        placeholderTextColor={textMuted}
                        returnKeyType="done"
                        onSubmitEditing={handleAddAllergy}
                      />
                    </View>
                    <Pressable
                      testID="btn-add-child-allergy"
                      style={[styles.addMiniBtn, { backgroundColor: primaryBlue, opacity: newAllergyInput.trim() ? 1 : 0.5 }]}
                      onPress={handleAddAllergy}
                      disabled={!newAllergyInput.trim()}
                    >
                      <Feather name="plus" size={16} color="#0B0F17" />
                    </Pressable>
                  </View>

                  {allergiesList.length > 0 ? (
                    <View style={styles.itemListWrap}>
                      {allergiesList.map((allergy) => (
                        <View key={allergy} style={[styles.itemBadgeSm, { backgroundColor: inputBg, borderColor }]}>
                          <Text style={[styles.itemBadgeTextSm, { color: inkText }]}>{allergy}</Text>
                          <Pressable
                            testID={`btn-remove-allergy-${allergy}`}
                            onPress={() => handleRemoveAllergy(allergy)}
                            hitSlop={8}
                          >
                            <Feather name="x" size={13} color={textMuted} />
                          </Pressable>
                        </View>
                      ))}
                    </View>
                  ) : null}
                </View>

                <View>
                  <Text style={[styles.miniLabel, { color: textMuted }]}>Antecedentes relevantes (opcional)</Text>
                  <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                    <View style={[styles.inputBoxSm, { flex: 1, backgroundColor: inputBg, borderColor }]}>
                      <TextInput
                        style={[styles.textInputSm, { color: inkText }]}
                        value={newHistoryInput}
                        onChangeText={setNewHistoryInput}
                        placeholder="Ej. Parto prematuro, asma familiar..."
                        placeholderTextColor={textMuted}
                        returnKeyType="done"
                        onSubmitEditing={handleAddHistory}
                      />
                    </View>
                    <Pressable
                      testID="btn-add-child-history"
                      style={[styles.addMiniBtn, { backgroundColor: primaryBlue, opacity: newHistoryInput.trim() ? 1 : 0.5 }]}
                      onPress={handleAddHistory}
                      disabled={!newHistoryInput.trim()}
                    >
                      <Feather name="plus" size={16} color="#0B0F17" />
                    </Pressable>
                  </View>

                  {historyList.length > 0 ? (
                    <View style={styles.itemListWrap}>
                      {historyList.map((hist) => (
                        <View key={hist} style={[styles.itemBadgeSm, { backgroundColor: inputBg, borderColor }]}>
                          <Text style={[styles.itemBadgeTextSm, { color: inkText }]}>{hist}</Text>
                          <Pressable
                            testID={`btn-remove-history-${hist}`}
                            onPress={() => handleRemoveHistory(hist)}
                            hitSlop={8}
                          >
                            <Feather name="x" size={13} color={textMuted} />
                          </Pressable>
                        </View>
                      ))}
                    </View>
                  ) : null}
                </View>
              </View>
            </View>
          ) : null}
        </View>

        {/* Botón Continuar */}
        <Pressable
          testID="btn-submit-add-child"
          style={[styles.btnSolid, { backgroundColor: primaryBlue, opacity: loading ? 0.7 : 1 }]}
          onPress={handleSave}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#0B0F17" />
          ) : (
            <Text style={styles.btnSolidText}>Continuar</Text>
          )}
        </Pressable>

        <Text style={[styles.footerNotice, { color: textMuted }]}>
          Podrás agregar más hijos cuando quieras.
        </Text>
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
    gap: 14,
  },
  photoCenterBox: {
    alignItems: 'center',
    paddingVertical: 6,
    gap: 6,
  },
  avatarDashed: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 2,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoSubText: {
    fontSize: 12,
    fontWeight: '600',
  },
  fieldWrap: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  inputBox: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    height: 48,
    justifyContent: 'center',
  },
  textInput: {
    fontSize: 15,
    fontWeight: '600',
  },
  hintAge: {
    fontSize: 12.5,
    fontWeight: '700',
    marginTop: 2,
    paddingHorizontal: 2,
  },
  segmentedWrap: {
    flexDirection: 'row',
    borderRadius: 14,
    borderWidth: 1,
    padding: 3,
    height: 46,
  },
  segItem: {
    flex: 1,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segItemActive: {
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  segText: {
    fontSize: 14,
    fontWeight: '700',
  },
  segTextActive: {
    color: '#0B0F17',
    fontWeight: '800',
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
    fontSize: 14,
    fontWeight: '700',
  },
  rowSub: {
    fontSize: 12,
  },
  expandedContent: {
    padding: 14,
  },
  miniColInputs: {
    flexDirection: 'row',
    gap: 10,
  },
  miniInputGroup: {
    flex: 1,
    gap: 4,
  },
  miniLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  inputBoxSm: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    height: 38,
    justifyContent: 'center',
  },
  textInputSm: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  btnSolid: {
    height: 50,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  btnSolidText: {
    color: '#0B0F17',
    fontSize: 15,
    fontWeight: '800',
  },
  footerNotice: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 2,
  },
  errorAlert: {
    backgroundColor: '#FEE2E2',
    borderColor: '#EF4444',
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
  },
  errorAlertText: {
    color: '#DC2626',
    fontSize: 13,
    fontWeight: '600',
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
    height: 38,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  bloodTypePillText: {
    fontSize: 13,
  },
  addMiniBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemListWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },
  itemBadgeSm: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 4,
    paddingLeft: 8,
    paddingRight: 6,
    gap: 5,
  },
  itemBadgeTextSm: {
    fontSize: 12,
    fontWeight: '600',
  },
});

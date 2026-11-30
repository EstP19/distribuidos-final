import React from 'react';
import { Pressable, StyleSheet, View as RNView } from 'react-native';
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Text } from '../../ui';
import { OnboardingScreenFrame } from '../../modules/onboarding/components/OnboardingScreenFrame';

export interface OnboardingReviewSummary {
  country?: string;
  timezone?: string;
  careSpaceName?: string;
  childName?: string;
  familyNames?: string;
  preferredName?: string;
  birthDate?: string;
  timeOfBirth?: string;
  birthTimeZone?: string;
  birthWeightGrams?: number | null;
  birthLengthCm?: number | null;
  birthHeadCircumferenceCm?: number | null;
  referenceSex?: string;
  isPremature?: boolean | null;
  gestationalAgeWeeks?: number | null;
  gestationalAgeDays?: number | null;
  allergies?: string[];
  guardianRelationship?: string;
}

export interface ReviewScreenScreenProps {
  errorMessage?: string;
  step?: number;
  progressPercent?: number;
  summary?: OnboardingReviewSummary;
  onConfirm?: () => void;
  onEditStep?: (stepName: string) => void;
  onBack?: () => void;
  isSubmitting?: boolean;
}

export const ReviewScreenScreen: React.FC<ReviewScreenScreenProps> = ({
  errorMessage,
  step = 5,
  progressPercent = 100,
  summary = {
    country: 'No especificado',
    timezone: 'America/Bogota',
    careSpaceName: 'Espacio Familiar',
    childName: 'Hijo/a',
    birthDate: 'No indicada',
    referenceSex: 'No indicado',
    isPremature: false,
    allergies: ['Ninguna alergia registrada'],
    guardianRelationship: 'Tutor',
  },
  onConfirm = () => {},
  onEditStep,
  onBack,
  isSubmitting = false,
}) => {
  return (
    <OnboardingScreenFrame
      headerTitle="Resumen"
      step={step}
      totalSteps={5}
      progressPercent={progressPercent}
      title="Revisa la información"
      subtitle="Verifica que todos los datos sean correctos antes de crear el perfil de tu hijo/a."
      onBack={onBack}
      onContinue={onConfirm}
      continueText="Confirmar y Guardar"
      continueLoading={isSubmitting}
      testID="review-screen"
    >
      {errorMessage ? <Text accessibilityRole="alert" colorRole="error" style={styles.errorMessage}>{errorMessage}</Text> : null}
      <RNView style={styles.container}>
        {/* Card 1: Espacio Familiar & Rol */}
        <RNView style={styles.card}>
          <RNView style={styles.cardHeaderRow}>
            <RNView style={styles.cardHeaderTitleGroup}>
              <Feather name="home" size={18} color="#0284C7" />
              <Text variant="bodyLarge" style={styles.cardTitle}>
                Espacio Familiar & Rol
              </Text>
            </RNView>
            {onEditStep ? (
              <Pressable
                onPress={() => onEditStep('create-care-space')}
                accessibilityRole="button"
                accessibilityLabel="Editar espacio familiar"
                style={styles.editButton}
              >
                <Feather name="edit-2" size={16} color="#0284C7" />
              </Pressable>
            ) : null}
          </RNView>

          <RNView style={styles.cardContent}>
            <RNView style={styles.infoRow}>
              <Text style={styles.infoLabel}>Nombre del espacio:</Text>
              <Text style={styles.infoValue}>{summary.careSpaceName || 'No indicado'}</Text>
            </RNView>
            <RNView style={styles.infoRow}>
              <Text style={styles.infoLabel}>Tu relación:</Text>
              <Text style={styles.infoValue}>{summary.guardianRelationship || 'Tutor'}</Text>
            </RNView>
          </RNView>
        </RNView>

        {/* Card 2: Perfil del Niño */}
        <RNView style={styles.card}>
          <RNView style={styles.cardHeaderRow}>
            <RNView style={styles.cardHeaderTitleGroup}>
              <Ionicons name="person-outline" size={18} color="#0284C7" />
              <Text variant="bodyLarge" style={styles.cardTitle}>
                Perfil del Niño/a
              </Text>
            </RNView>
            {onEditStep ? (
              <Pressable
                onPress={() => onEditStep('child-identity')}
                accessibilityRole="button"
                accessibilityLabel="Editar perfil del niño"
                style={styles.editButton}
              >
                <Feather name="edit-2" size={16} color="#0284C7" />
              </Pressable>
            ) : null}
          </RNView>

          <RNView style={styles.cardContent}>
            <RNView style={styles.infoRow}>
              <Text style={styles.infoLabel}>Nombre o apodo:</Text>
              <Text style={styles.infoValue}>{summary.childName || 'No indicado'}</Text>
            </RNView>
            <RNView style={styles.infoRow}>
              <Text style={styles.infoLabel}>Apellidos:</Text>
              <Text style={styles.infoValue}>{summary.familyNames || 'No indicados'}</Text>
            </RNView>
            <RNView style={styles.infoRow}>
              <Text style={styles.infoLabel}>Nombre preferido:</Text>
              <Text style={styles.infoValue}>{summary.preferredName || 'No indicado'}</Text>
            </RNView>
            <RNView style={styles.infoRow}>
              <Text style={styles.infoLabel}>Fecha de nacimiento:</Text>
              <Text style={styles.infoValue}>{summary.birthDate || 'No indicada'}</Text>
            </RNView>
            <RNView style={styles.infoRow}>
              <Text style={styles.infoLabel}>Hora de nacimiento:</Text>
              <Text style={styles.infoValue}>{summary.timeOfBirth || 'No indicada'}</Text>
            </RNView>
            <RNView style={styles.infoRow}>
              <Text style={styles.infoLabel}>Zona horaria de nacimiento:</Text>
              <Text style={styles.infoValue}>{summary.birthTimeZone || 'No indicada'}</Text>
            </RNView>
            <RNView style={styles.infoRow}>
              <Text style={styles.infoLabel}>Sexo de referencia:</Text>
              <Text style={styles.infoValue}>{summary.referenceSex || 'No indicado'}</Text>
            </RNView>
          </RNView>
        </RNView>

        {/* Card 3: Datos Clínicos & Ubicación */}
        <RNView style={styles.card}>
          <RNView style={styles.cardHeaderRow}>
            <RNView style={styles.cardHeaderTitleGroup}>
              <MaterialCommunityIcons name="stethoscope" size={18} color="#0284C7" />
              <Text variant="bodyLarge" style={styles.cardTitle}>
                Detalles Clínicos & País
              </Text>
            </RNView>
            {onEditStep ? (
              <Pressable
                onPress={() => onEditStep('prematurity')}
                accessibilityRole="button"
                accessibilityLabel="Editar detalles clínicos"
                style={styles.editButton}
              >
                <Feather name="edit-2" size={16} color="#0284C7" />
              </Pressable>
            ) : null}
          </RNView>

          <RNView style={styles.cardContent}>
            <RNView style={styles.infoRow}>
              <Text style={styles.infoLabel}>Nacimiento prematuro:</Text>
              <Text style={styles.infoValue}>{summary.isPremature ? 'Sí (< 37 sem)' : 'No / A término'}</Text>
            </RNView>
            <RNView style={styles.infoRow}>
              <Text style={styles.infoLabel}>Edad gestacional:</Text>
              <Text style={styles.infoValue}>
                {summary.gestationalAgeWeeks === null || summary.gestationalAgeWeeks === undefined
                  ? 'No indicada'
                  : `${summary.gestationalAgeWeeks} sem ${summary.gestationalAgeDays ?? 0} días`}
              </Text>
            </RNView>
            <RNView style={styles.infoRow}>
              <Text style={styles.infoLabel}>Peso al nacer:</Text>
              <Text style={styles.infoValue}>{summary.birthWeightGrams ? `${summary.birthWeightGrams} g` : 'No indicado'}</Text>
            </RNView>
            <RNView style={styles.infoRow}>
              <Text style={styles.infoLabel}>Talla / longitud al nacer:</Text>
              <Text style={styles.infoValue}>{summary.birthLengthCm != null ? `${summary.birthLengthCm} cm` : 'No indicada'}</Text>
            </RNView>
            <RNView style={styles.infoRow}>
              <Text style={styles.infoLabel}>Perímetro cefálico al nacer:</Text>
              <Text style={styles.infoValue}>{summary.birthHeadCircumferenceCm != null ? `${summary.birthHeadCircumferenceCm} cm` : 'No indicado'}</Text>
            </RNView>
            <RNView style={styles.infoRow}>
              <Text style={styles.infoLabel}>Alergias:</Text>
              <Text style={styles.infoValue}>
                {summary.allergies && summary.allergies.length > 0
                  ? summary.allergies.join(', ')
                  : 'Ninguna conocida'}
              </Text>
            </RNView>
            <RNView style={styles.infoRow}>
              <Text style={styles.infoLabel}>País de atención:</Text>
              <Text style={styles.infoValue}>{summary.country || 'No especificado'}</Text>
            </RNView>
            <RNView style={styles.infoRow}>
              <Text style={styles.infoLabel}>Zona horaria:</Text>
              <Text style={styles.infoValue}>{summary.timezone || 'America/Bogota'}</Text>
            </RNView>
          </RNView>
        </RNView>
      </RNView>
    </OnboardingScreenFrame>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 16,
    paddingBottom: 8,
  },
  errorMessage: {
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    gap: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: 10,
  },
  cardHeaderTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardTitle: {
    fontWeight: '700',
    fontSize: 16,
    color: '#0F172A',
  },
  editButton: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: '#F0F9FF',
  },
  cardContent: {
    gap: 8,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 13,
    color: '#64748B',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
  },
});

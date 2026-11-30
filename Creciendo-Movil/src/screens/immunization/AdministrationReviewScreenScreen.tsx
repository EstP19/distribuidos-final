import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button } from '../../ui/button';
import { Card, CardContent } from '../../ui/card';
import { Text } from '../../ui/text';
import { AdministrationSource } from '../../modules/immunization/immunization-contracts';

export interface AdministrationReviewScreenScreenProps {
  childName?: string;
  countryPackage?: string;
  vaccineCode?: string;
  doseNumber?: number;
  administeredAt?: string;
  source?: AdministrationSource;
  lotNumber?: string;
  clinicLocation?: string;
  notes?: string;
  isSubmitting?: boolean;
  onConfirmSubmit?: () => void;
  onEditDetails?: () => void;
}

export function AdministrationReviewScreenScreen({
  childName = 'Mateo',
  countryPackage = 'COLOMBIA_PAI',
  vaccineCode = 'BCG',
  doseNumber = 1,
  administeredAt = '2026-02-01',
  source = 'GUARDIAN_DECLARATION',
  lotNumber,
  clinicLocation,
  notes,
  isSubmitting = false,
  onConfirmSubmit,
  onEditDetails,
}: AdministrationReviewScreenScreenProps): React.JSX.Element {
  const [confirmedDeclaration, setConfirmedDeclaration] = useState(false);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title} testID="admin-review-title">
        Revisar Registro de Vacuna
      </Text>
      <Text style={styles.subtitle}>
        Verifica la información antes de guardar el registro clínico para {childName}.
      </Text>

      <Card style={styles.reviewCard} testID="review-details-card">
        <CardContent style={styles.cardContent}>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Niño(a):</Text>
            <Text style={styles.value}>{childName}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Esquema de País:</Text>
            <Text style={styles.value}>{countryPackage === 'COLOMBIA_PAI' ? 'Colombia (PAI)' : 'Estados Unidos (ACIP)'}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Vacuna / Dosis:</Text>
            <Text style={styles.value}>
              {vaccineCode} (Dosis {doseNumber})
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Fecha de Aplicación:</Text>
            <Text style={styles.value}>{administeredAt}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.label}>Origen del Registro:</Text>
            <Text style={styles.value}>{source}</Text>
          </View>
          {lotNumber ? (
            <View style={styles.detailRow}>
              <Text style={styles.label}>Número de Lote:</Text>
              <Text style={styles.value}>{lotNumber}</Text>
            </View>
          ) : null}
          {clinicLocation ? (
            <View style={styles.detailRow}>
              <Text style={styles.label}>Centro de Salud:</Text>
              <Text style={styles.value}>{clinicLocation}</Text>
            </View>
          ) : null}
          {notes ? (
            <View style={styles.detailRow}>
              <Text style={styles.label}>Observaciones:</Text>
              <Text style={styles.value}>{notes}</Text>
            </View>
          ) : null}
        </CardContent>
      </Card>

      <Card
        style={[styles.confirmCard, confirmedDeclaration && styles.confirmCardActive]}
        testID="declaration-confirm-toggle"
        onPress={() => setConfirmedDeclaration(!confirmedDeclaration)}
      >
        <CardContent style={styles.cardContent}>
          <Text style={styles.confirmText}>
            {confirmedDeclaration ? '✓ Confirmado: Declaro que la vacuna fue aplicada' : '☐ Toca aquí para declarar que la vacuna fue efectivamente aplicada al niño(a)'}
          </Text>
        </CardContent>
      </Card>

      <Text style={styles.label}>Declaración del tutor · Pendiente de verificación. Este registro no constituye una validación clínica.</Text>

      <Button
        testID="confirm-submit-btn"
        disabled={!confirmedDeclaration || isSubmitting}
        onPress={() => onConfirmSubmit && onConfirmSubmit()}
      >
        {isSubmitting ? 'Guardando...' : 'Confirmar y Guardar Registro'}
      </Button>

      {onEditDetails && (
        <Button testID="edit-details-btn" variant="outline" onPress={onEditDetails}>
          Modificar Datos
        </Button>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    padding: 16,
    gap: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0F172A',
  },
  subtitle: {
    fontSize: 13,
    color: '#64748B',
    lineHeight: 18,
  },
  reviewCard: {
    backgroundColor: '#F8FAFC',
    padding: 12,
  },
  cardContent: {
    gap: 10,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 13,
    color: '#64748B',
    fontWeight: '600',
  },
  value: {
    fontSize: 13,
    color: '#0F172A',
    fontWeight: '700',
  },
  confirmCard: {
    backgroundColor: '#FEF3C7',
    borderColor: '#F59E0B',
    borderWidth: 1,
    padding: 12,
  },
  confirmCardActive: {
    backgroundColor: '#DCFCE7',
    borderColor: '#22C55E',
  },
  confirmText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#15803D',
  },
});

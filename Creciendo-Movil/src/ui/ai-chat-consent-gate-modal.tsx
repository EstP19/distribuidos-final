import React from 'react';
import {
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View as RNView,
} from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { Text } from './text';
import { Card, CardContent } from './card';
import { AIConsentService } from '../services/ai-consent-service';

export interface AIChatConsentGateModalProps {
  visible: boolean;
  onAccept: () => void;
  onDecline: () => void;
}

export const AIChatConsentGateModal: React.FC<AIChatConsentGateModalProps> = ({
  visible,
  onAccept,
  onDecline,
}) => {
  if (!visible) return null;

  const handleOpenTerms = () => {
    AIConsentService.openTermsAndConditions();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onDecline}>
      <RNView style={styles.modalOverlay}>
        <RNView style={styles.modalCard} testID="ai-chat-consent-gate-modal">
          {/* Header */}
          <RNView style={styles.header}>
            <RNView style={styles.iconCircle}>
              <MaterialCommunityIcons name="robot" size={26} color="#0284C7" />
            </RNView>
            <Text variant="titleMedium" style={styles.title}>
              Aviso de Uso de Creciendo IA
            </Text>
            <Text variant="caption" style={styles.subtitle}>
              Acompañamiento Pediátrico y Orientación Educativa
            </Text>
          </RNView>

          <ScrollView
            style={styles.scrollArea}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            {/* Alerta de Seguridad Médica */}
            <Card style={styles.alertCard}>
              <CardContent style={styles.alertCardContent}>
                <Feather name="shield" size={18} color="#B45309" />
                <Text style={styles.alertText}>
                  Creciendo IA es un asistente formativo. No emite diagnósticos médicos ni prescripciones. Ante signos de urgencia, acude a un centro médico.
                </Text>
              </CardContent>
            </Card>

            {/* Puntos Clave */}
            <RNView style={styles.pointsList}>
              <RNView style={styles.pointRow}>
                <Feather name="check-circle" size={16} color="#0284C7" style={styles.pointIcon} />
                <Text style={styles.pointText}>
                  <Text style={styles.boldText}>Orientación Pedagógica:</Text> Respuestas basadas en esquemas de desarrollo y guías clínicas para resolver dudas cotidianas.
                </Text>
              </RNView>

              <RNView style={styles.pointRow}>
                <Feather name="lock" size={16} color="#0284C7" style={styles.pointIcon} />
                <Text style={styles.pointText}>
                  <Text style={styles.boldText}>Privacidad y Seguridad:</Text> Tus consultas se procesan bajo un entorno seguro y aislado, sin venta de datos a terceros.
                </Text>
              </RNView>

              <RNView style={styles.pointRow}>
                <Feather name="user-check" size={16} color="#0284C7" style={styles.pointIcon} />
                <Text style={styles.pointText}>
                  <Text style={styles.boldText}>Control del Tutor:</Text> Conservas el control total de la información y registros de tus hijos.
                </Text>
              </RNView>
            </RNView>

            {/* Enlace dinámico a Términos y Condiciones */}
            <TouchableOpacity
              onPress={handleOpenTerms}
              style={styles.termsLinkContainer}
              accessibilityRole="link"
              activeOpacity={0.7}
            >
              <RNView style={styles.termsLinkInner}>
                <Text style={styles.termsLinkHighlight}>Términos y Condiciones completos</Text>
                <Feather name="external-link" size={13} color="#0284C7" />
              </RNView>
            </TouchableOpacity>
          </ScrollView>

          {/* Botones de Acción */}
          <RNView style={styles.actionsContainer}>
            <TouchableOpacity
              onPress={onAccept}
              style={styles.acceptButton}
              accessibilityRole="button"
              activeOpacity={0.85}
              testID="ai-consent-accept-button"
            >
              <Text style={styles.acceptButtonText}>Aceptar y Chatear</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={onDecline}
              style={styles.declineButton}
              accessibilityRole="button"
              activeOpacity={0.8}
              testID="ai-consent-decline-button"
            >
              <Text style={styles.declineButtonText}>No acepto / Volver al inicio</Text>
            </TouchableOpacity>
          </RNView>
        </RNView>
      </RNView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === 'ios' ? 24 : 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 16,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 18,
    elevation: 10,
    maxHeight: Platform.OS === 'ios' ? '86%' : '90%',
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    alignItems: 'center',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    flexShrink: 0,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#E0F2FE',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 2,
  },
  scrollArea: {
    flexShrink: 1,
    marginVertical: 8,
  },
  scrollContent: {
    gap: 10,
    paddingBottom: 8,
  },
  alertCard: {
    backgroundColor: '#FEF3C7',
    borderColor: '#F59E0B',
    borderRadius: 14,
    borderWidth: 1,
  },
  alertCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
  },
  alertText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
    color: '#92400E',
    fontWeight: '600',
  },
  pointsList: {
    gap: 8,
    paddingVertical: 2,
  },
  pointRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  pointIcon: {
    marginTop: 2,
  },
  pointText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 17,
    color: '#334155',
  },
  boldText: {
    fontWeight: '700',
    color: '#0F172A',
  },
  termsLinkContainer: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginTop: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  termsLinkInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  termsLinkText: {
    fontSize: 12,
    color: '#475569',
    textAlign: 'center',
    lineHeight: 17,
  },
  termsLinkHighlight: {
    color: '#0284C7',
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  actionsContainer: {
    gap: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    flexShrink: 0,
  },
  acceptButton: {
    height: 46,
    borderRadius: 12,
    backgroundColor: '#0284C7',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#0284C7',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 5,
    elevation: 3,
  },
  acceptButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  declineButton: {
    height: 42,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  declineButtonText: {
    color: '#475569',
    fontSize: 13.5,
    fontWeight: '600',
  },
});


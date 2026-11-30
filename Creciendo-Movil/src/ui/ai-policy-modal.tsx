import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, TouchableOpacity, View as RNView } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { Text } from './text';
import { Card, CardContent } from './card';

export interface AIPolicyModalProps {
  visible: boolean;
  onClose: () => void;
}

export const AIPolicyModal: React.FC<AIPolicyModalProps> = ({ visible, onClose }) => {
  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.modalOverlay} onPress={onClose}>
        <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()} testID="ai-policy-modal">
          <RNView style={styles.modalHeader}>
            <RNView style={styles.headerTitleRow}>
              <RNView style={styles.iconCircle}>
                <MaterialCommunityIcons name="robot" size={20} color="#0284C7" />
              </RNView>
              <RNView style={styles.headerTexts}>
                <Text variant="titleMedium" style={styles.title}>
                  Políticas y Uso de IA
                </Text>
                <Text variant="caption" style={styles.subtitle}>
                  Fines exclusivamente educativos y de orientación
                </Text>
              </RNView>
            </RNView>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn} accessibilityRole="button" accessibilityLabel="Cerrar">
              <Feather name="x" size={20} color="#64748B" />
            </TouchableOpacity>
          </RNView>

          <ScrollView style={styles.scrollArea} contentContainerStyle={styles.scrollInner} showsVerticalScrollIndicator>
            {/* Tarjeta de Alerta Clínica */}
            <Card style={styles.alertCard}>
              <CardContent style={styles.alertCardContent}>
                <Feather name="alert-triangle" size={20} color="#B45309" />
                <Text style={styles.alertText}>
                  Creciendo no reemplaza la consulta profesional. No emite diagnósticos médicos, prescripciones ni planes farmacológicos.
                </Text>
              </CardContent>
            </Card>

            <Text style={styles.sectionTitle}>1. Propósito de la Inteligencia Artificial</Text>
            <Text style={styles.paragraph}>
              El asistente de IA de Creciendo está diseñado para brindar orientación educativa, explicar conceptos sobre hitos del desarrollo, esquemas de vacunación y organización de registros pediátricos para empoderar a los tutores.
            </Text>

            <Text style={styles.sectionTitle}>2. Qué se hace con los datos en la IA</Text>
            <Text style={styles.paragraph}>
              • <Text style={styles.boldText}>Aislamiento de contexto:</Text> Cada interacción se procesa exclusivamente dentro del espacio de cuidado y perfil del niño activo.
            </Text>
            <Text style={styles.paragraph}>
              • <Text style={styles.boldText}>Privacidad estricta:</Text> Los datos de salud y consultas no se venden, no se comparten con anunciantes ni se utilizan para entrenar modelos públicos sin autorización.
            </Text>
            <Text style={styles.paragraph}>
              • <Text style={styles.boldText}>Transmisión segura:</Text> Todas las peticiones están cifradas de extremo a extremo mediante protocolos TLS/HTTPS y autenticación tokenizada.
            </Text>

            <Text style={styles.sectionTitle}>3. Protocolo de Signos de Alarma</Text>
            <Text style={styles.paragraph}>
              El sistema evalúa de forma determinista señales de urgencia. Ante signos de alarma médica, el flujo educativo se interrumpe y se instruye acudir de inmediato a un centro de urgencias.
            </Text>

            <Text style={styles.sectionTitle}>4. Responsabilidad del Tutor</Text>
            <Text style={styles.paragraph}>
              La información suministrada sirve como apoyo de referencia. Cualquier duda sobre la salud, síntomas persistentes o tratamientos debe ser evaluada presencialmente por el pediatra o profesional de salud tratante.
            </Text>
          </ScrollView>

          <TouchableOpacity onPress={onClose} style={styles.understoodBtn} accessibilityRole="button">
            <Text style={styles.understoodBtnText}>Entendido</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '85%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#E0F2FE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTexts: {
    flex: 1,
  },
  title: {
    fontWeight: '800',
    fontSize: 17,
    color: '#0F172A',
  },
  subtitle: {
    color: '#64748B',
    fontSize: 12,
  },
  closeBtn: {
    padding: 6,
    borderRadius: 8,
  },
  scrollArea: {
    marginVertical: 14,
  },
  scrollInner: {
    gap: 10,
    paddingBottom: 10,
  },
  alertCard: {
    backgroundColor: '#FEF3C7',
    borderColor: '#F59E0B',
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 6,
  },
  alertCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
  },
  alertText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    color: '#92400E',
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0F172A',
    marginTop: 6,
  },
  paragraph: {
    fontSize: 13,
    lineHeight: 19,
    color: '#475569',
  },
  boldText: {
    fontWeight: '700',
    color: '#1E293B',
  },
  understoodBtn: {
    height: 48,
    borderRadius: 14,
    backgroundColor: '#0284C7',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  understoodBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});

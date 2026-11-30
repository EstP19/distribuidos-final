import React, { useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  TouchableOpacity,
  View as RNView,
} from 'react-native';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { Feather } from '@expo/vector-icons';
import { Text } from './text';

export interface CreciendoDatePickerModalProps {
  visible: boolean;
  value: Date;
  mode?: 'date' | 'time' | 'datetime';
  title?: string;
  maximumDate?: Date;
  minimumDate?: Date;
  is24Hour?: boolean;
  onConfirm: (date: Date) => void;
  onCancel: () => void;
  testID?: string;
}

export const CreciendoDatePickerModal: React.FC<CreciendoDatePickerModalProps> = ({
  visible,
  value,
  mode = 'date',
  title = 'Seleccionar fecha',
  maximumDate,
  minimumDate,
  is24Hour = true,
  onConfirm,
  onCancel,
  testID = 'creciendo-date-picker-modal',
}) => {
  const [tempDate, setTempDate] = useState<Date>(value || new Date());

  React.useEffect(() => {
    if (visible && value) {
      setTempDate(value);
    }
  }, [visible, value]);

  if (!visible) return null;

  if (Platform.OS === 'android') {
    return (
      <DateTimePicker
        testID={testID}
        value={value || new Date()}
        mode={mode === 'datetime' ? 'date' : mode}
        display="default"
        maximumDate={maximumDate}
        minimumDate={minimumDate}
        is24Hour={is24Hour}
        onChange={(event: DateTimePickerEvent, selectedDate?: Date) => {
          if (event.type === 'dismissed' || !selectedDate) {
            onCancel();
            return;
          }
          onConfirm(selectedDate);
        }}
      />
    );
  }

  // iOS: Modal emergente inferior con fondo blanco, números oscuros con alto contraste y botones de acción
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onCancel}>
      <Pressable style={styles.modalOverlay} onPress={onCancel}>
        <Pressable style={styles.modalCard} onPress={(e) => e.stopPropagation()} testID={testID}>
          <RNView style={styles.modalHeader}>
            <Text variant="titleMedium" style={styles.modalTitleText}>
              {title}
            </Text>
            <TouchableOpacity onPress={onCancel} style={styles.closeBtn} accessibilityRole="button">
              <Feather name="x" size={20} color="#64748B" />
            </TouchableOpacity>
          </RNView>

          <RNView style={styles.pickerContainer}>
            <DateTimePicker
              value={tempDate}
              mode={mode === 'datetime' ? 'date' : mode}
              display="spinner"
              themeVariant="light"
              textColor="#0F172A"
              maximumDate={maximumDate}
              minimumDate={minimumDate}
              is24Hour={is24Hour}
              locale="es-ES"
              onChange={(_event: DateTimePickerEvent, selectedDate?: Date) => {
                if (selectedDate) {
                  setTempDate(selectedDate);
                }
              }}
              style={styles.iosPicker}
            />
          </RNView>

          <RNView style={styles.modalActions}>
            <TouchableOpacity
              onPress={onCancel}
              style={styles.cancelBtn}
              accessibilityRole="button"
            >
              <Text style={styles.cancelBtnText}>Cancelar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => onConfirm(tempDate)}
              style={styles.confirmBtn}
              accessibilityRole="button"
              testID={`${testID}-confirm`}
            >
              <Text style={styles.confirmBtnText}>Confirmar</Text>
            </TouchableOpacity>
          </RNView>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: Platform.OS === 'ios' ? 36 : 24,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  modalTitleText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
  },
  closeBtn: {
    padding: 6,
    borderRadius: 8,
  },
  pickerContainer: {
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    minHeight: 216,
  },
  iosPicker: {
    width: '100%',
    height: 216,
    backgroundColor: '#FFFFFF',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  cancelBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#475569',
  },
  confirmBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#0284C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

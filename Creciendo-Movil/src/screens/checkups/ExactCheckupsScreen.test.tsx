import { AppAlert } from '@/ui/app-dialog-store';
import React from 'react';
import { fireEvent, act } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import {
  ExactCheckupsScreen,
  CheckupRecord,
  TimelineEvent,
} from './ExactCheckupsScreen';

jest.mock('@react-native-community/datetimepicker', () => {
  const React = require('react');
  const { View } = require('react-native');
  return function MockDateTimePicker(props: any) {
    return React.createElement(View, { testID: 'mock-datetimepicker', ...props });
  };
});

const sampleCheckups: CheckupRecord[] = [
  {
    id: 'chk-1',
    type: 'Control de crecimiento',
    doctorName: 'Dra. Salazar',
    date: '20 ago',
    dateRaw: '2026-08-20T10:00:00Z',
    hasGrowthFeed: true,
    weightKg: 7.1,
    heightCm: 66.0,
    headCm: 43.0,
    notes: 'Desarrollo motriz adecuado.',
  },
  {
    id: 'chk-2',
    type: 'Pediatría general',
    doctorName: 'Dr. Ramírez',
    date: '20 jun',
    dateRaw: '2026-06-20T11:00:00Z',
    hasGrowthFeed: false,
    attachmentsCount: 1,
  },
];

const sampleTimeline: TimelineEvent[] = [
  {
    id: 'evt-1',
    dateLabel: '20 ago',
    yearLabel: '2026',
    rawDate: '2026-08-20T10:00:00Z',
    type: 'checkup',
    title: 'Control de crecimiento',
    subtitle: 'Dra. Salazar · 7,1 kg · 66 cm · 43 cm',
    nodeBg: '#1E293B',
    nodeColor: '#38BDF8',
  },
  {
    id: 'evt-2',
    dateLabel: '19 feb',
    yearLabel: '2026',
    rawDate: '2026-02-19T08:00:00Z',
    type: 'birth',
    title: 'Martina nació',
    subtitle: '3,4 kg · 49 cm · Hospital San Juan',
    nodeBg: '#FEF3C7',
    nodeColor: '#D97706',
  },
];

describe('ExactCheckupsScreen', () => {
  test('renders main checkups screen with upcoming card and history list', async () => {
    const { getByText, getByTestId } = await renderMobile(
      <ExactCheckupsScreen
        childName="Martina"
        childAgeMonths={7}
        checkups={sampleCheckups}
        timelineEvents={sampleTimeline}
      />
    );

    expect(getByText('Controles')).toBeTruthy();
    expect(getByText('Martina')).toBeTruthy();
    expect(getByText('Próximo control')).toBeTruthy();
    expect(getByText('Pediatría · control de los 8 meses')).toBeTruthy();
    expect(getByText(/Historial · 2 registros/)).toBeTruthy();
    expect(getByText('Control de crecimiento')).toBeTruthy();
    expect(getByTestId('btn-new-checkup')).toBeTruthy();
  });

  test('navigates to Timeline and back to main view', async () => {
    const { getByText, getByTestId, queryByText } = await renderMobile(
      <ExactCheckupsScreen
        childName="Martina"
        childAgeMonths={7}
        checkups={sampleCheckups}
        timelineEvents={sampleTimeline}
      />
    );

    // Open timeline
    await act(async () => {
      fireEvent.press(getByTestId('btn-open-timeline'));
    });

    expect(getByText('Historial')).toBeTruthy();
    expect(getByText(/2 eventos/)).toBeTruthy();
    expect(getByText('Martina nació')).toBeTruthy();

    // Back to main
    await act(async () => {
      fireEvent.press(getByTestId('btn-back-timeline'));
    });

    expect(queryByText('Historial')).toBeNull();
    expect(getByText('Controles')).toBeTruthy();
  });

  test('opens new checkup form, uses select modal for type, enters peso, talla, cefalico and submits', async () => {
    const onSave = jest.fn().mockResolvedValue(undefined);
    const { getByText, getByTestId, getAllByText } = await renderMobile(
      <ExactCheckupsScreen
        childName="Martina"
        childAgeMonths={7}
        checkups={sampleCheckups}
        timelineEvents={sampleTimeline}
        onSaveCheckup={onSave}
      />
    );

    // Open new checkup
    await act(async () => {
      fireEvent.press(getByTestId('btn-new-checkup'));
    });

    expect(getByText('Registrar control')).toBeTruthy();
    expect(getByText('Fecha *')).toBeTruthy();
    expect(getByText('Tipo de control')).toBeTruthy();

    // Open Type select modal
    await act(async () => {
      fireEvent.press(getByTestId('btn-open-type-select'));
    });

    expect(getByText('Seleccionar tipo de control')).toBeTruthy();

    // Select 'Control de los 6 meses (Inicio AC)'
    await act(async () => {
      fireEvent.press(getByText('Control de los 6 meses (Inicio AC)'));
    });

    // Fill doctor, peso, talla, cefalico and notes
    await act(async () => {
      fireEvent.changeText(getByTestId('input-checkup-doctor'), 'Dra. Salazar');
      fireEvent.changeText(getByTestId('input-checkup-weight'), '7.4');
      fireEvent.changeText(getByTestId('input-checkup-height'), '67.5');
      fireEvent.changeText(getByTestId('input-checkup-head'), '42.5');
      fireEvent.changeText(getByTestId('input-checkup-notes'), 'Sedestación adecuada.');
    });

    // Submit
    await act(async () => {
      fireEvent.press(getByTestId('btn-submit-checkup'));
    });

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'Control de los 6 meses (Inicio AC)',
        doctorName: 'Dra. Salazar',
        weight: 7.4,
        height: 67.5,
        headCircumference: 42.5,
        notes: 'Sedestación adecuada.',
      })
    );
  });

  test('renders birth data card on main view and handles filtering in timeline', async () => {
    const { getByText, getByTestId, queryByText } = await renderMobile(
      <ExactCheckupsScreen
        childName="Martina"
        childBirthDate="19 de febrero de 2026"
        childAgeMonths={7}
        birthData={{
          weightGrams: 3200,
          lengthCm: 50,
          headCm: 35,
          bloodType: 'O+',
          gestationalWeeks: 39,
        }}
        checkups={sampleCheckups}
        timelineEvents={sampleTimeline}
      />
    );

    // Birth card has title and birth date
    expect(getByText(/Nacimiento de Martina/)).toBeTruthy();
    expect(getByText(/19 de febrero de 2026/)).toBeTruthy();

    // Open timeline
    await act(async () => {
      fireEvent.press(getByTestId('btn-open-timeline'));
    });

    // Verify filter chips exist
    expect(getByText(/Todos/)).toBeTruthy();
    expect(getByText('Controles')).toBeTruthy();
    expect(getByText('Vacunas')).toBeTruthy();

    // Tap on an event to open detail modal
    await act(async () => {
      fireEvent.press(getByText('Control de crecimiento'));
    });

    expect(getByText('Cerrar')).toBeTruthy();

    // Close detail modal
    await act(async () => {
      fireEvent.press(getByText('Cerrar'));
    });
  });

  test('calls onScheduleReminder when tapping Recordármelo', async () => {
    const onScheduleMock = jest.fn().mockResolvedValue(true);
    const { getByTestId, getByText } = await renderMobile(
      <ExactCheckupsScreen
        childName="Martina"
        childAgeMonths={7}
        checkups={sampleCheckups}
        timelineEvents={sampleTimeline}
        onScheduleReminder={onScheduleMock}
      />
    );

    await act(async () => {
      fireEvent.press(getByTestId('btn-remind-checkup'));
    });

    expect(onScheduleMock).toHaveBeenCalled();
    expect(getByText(/Recordatorio activo/)).toBeTruthy();
  });
});

test.each([false, 'rejected'])('does not confirm an unsuccessful reminder (%s)', async result => {
  const callback = result === false ? jest.fn().mockResolvedValue(false) : jest.fn().mockRejectedValue(Error('denied'));
  const alert = jest.spyOn(AppAlert, 'alert').mockImplementation(() => {});
  try {
    const view = await renderMobile(<ExactCheckupsScreen childName="Fixture" childAgeMonths={7} checkups={sampleCheckups} onScheduleReminder={callback} />);
    await act(async () => { fireEvent.press(view.getByTestId('btn-remind-checkup')); });
    expect(view.queryByText(/Recordatorio activo/)).toBeNull();
    expect(view.getByText('Recordármelo')).toBeTruthy();
  } finally { alert.mockRestore(); }
});
test('hides the reminder action when the capability is not wired', async () => {
  const view = await renderMobile(<ExactCheckupsScreen childName="Fixture" childAgeMonths={7} checkups={sampleCheckups} />);
  expect(view.queryByTestId('btn-remind-checkup')).toBeNull();
});

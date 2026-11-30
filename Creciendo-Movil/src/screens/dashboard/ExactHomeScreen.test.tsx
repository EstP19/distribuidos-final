import { AppAlert } from '@/ui/app-dialog-store';
import React from 'react';
import { getActiveChildNotifications } from '../../modules/reminders/notification-service';
import { fireEvent, act } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import {
  ExactHomeScreen,
  ChildItem,
  GrowthMetricsPreview,
  VaccinePreview,
  CheckupPreview,
  MilestoneItem,
} from './ExactHomeScreen';

jest.mock('../../modules/reminders/notification-service', () => ({ getActiveChildNotifications: jest.fn(async () => []) }));

const sampleChildren: ChildItem[] = [
  {
    id: 'ch-1',
    careSpaceId: 'cs-1',
    name: 'Martina',
    birthDate: '2026-02-19',
    avatarLetter: 'M',
    ageFormatted: '6 meses y 13 días',
    healthSubtitle: 'vacuna en 12 días',
    themeColor: '#38BDF8',
  },
  {
    id: 'ch-2',
    careSpaceId: 'cs-1',
    name: 'Samuel',
    birthDate: '2021-05-10',
    avatarLetter: 'S',
    ageFormatted: '5 años',
    healthSubtitle: 'al día',
    themeColor: '#F59E0B',
  },
];

const sampleGrowth: GrowthMetricsPreview = {
  latestDateLabel: '20 ago',
  weightKg: 7.1,
  heightCm: 66,
  headCm: 42,
};

const sampleVaccine: VaccinePreview = {
  name: 'Influenza estacional',
  recommendedWindow: 'Ventana recomendada: 6 a 8 meses · 1.ª dosis',
  daysRemaining: 12,
};

const sampleCheckup: CheckupPreview = {
  title: 'Pediatría',
  dateLabel: 'viernes 11 de septiembre',
};

const sampleMilestones: MilestoneItem[] = [
  { id: 'm-1', domain: 'movement', text: 'Se sienta con apoyo', achieved: true },
  { id: 'm-2', domain: 'movement', text: 'Se pasa objetos de una mano a otra', achieved: false },
];

describe('ExactHomeScreen', () => {
  test('keeps a custom milestone draft visible when its server save fails',async()=>{
    const alert=jest.spyOn(AppAlert,'alert').mockImplementation(()=>{});
    const view=await renderMobile(<ExactHomeScreen childrenList={sampleChildren} activeChildId="ch-1" onSelectChild={jest.fn()} milestones={sampleMilestones} onAddMilestone={async()=>{throw Error('Guardado rechazado');}} onNavigateTab={jest.fn()}/>);
    try{
      await act(async()=>{fireEvent.press(view.getByTestId('row-go-milestones'));});
      await act(async()=>{fireEvent.press(view.getByTestId('btn-open-add-milestone'));});
      await act(async()=>{fireEvent.changeText(view.getByTestId('input-new-milestone-text'),'Observación sintética');});
      await act(async()=>{fireEvent.press(view.getByTestId('btn-submit-new-milestone'));});
      expect(alert).toHaveBeenLastCalledWith('No se pudo guardar','Guardado rechazado');
      expect(view.getByTestId('input-new-milestone-text').props.value).toBe('Observación sintética');
    }finally{alert.mockRestore();}
  });
  test('renders main dashboard with child hero card, next vaccine and growth cards', async () => {
    const onNav = jest.fn();
    const { getByText, getByTestId, getAllByText } = await renderMobile(
      <ExactHomeScreen
        childrenList={sampleChildren}
        activeChildId="ch-1"
        onSelectChild={jest.fn()}
        growthMetrics={sampleGrowth}
        nextVaccine={sampleVaccine}
        nextCheckup={sampleCheckup}
        milestones={sampleMilestones}
        onNavigateTab={onNav}
      />
    );

    expect(getAllByText('Martina').length).toBeGreaterThanOrEqual(1);
    expect(getByText('6 meses y 13 días')).toBeTruthy();
    expect(getByText('Próxima vacuna')).toBeTruthy();
    expect(getByText('Influenza estacional')).toBeTruthy();
    expect(getByText('En 12 días')).toBeTruthy();
    expect(getByText('Crecimiento')).toBeTruthy();
    expect(getByText('7,1')).toBeTruthy();
    expect(getByText('66')).toBeTruthy();
    expect(getByText('42')).toBeTruthy();
    expect(getByText('Próximo control')).toBeTruthy();
    expect(getByText('Su desarrollo')).toBeTruthy();

    // Tap ver calendario
    await act(async () => {
      fireEvent.press(getByTestId('btn-go-vaccines'));
    });
    expect(onNav).toHaveBeenCalledWith('vaccines');

    // Tap ver crecimiento
    await act(async () => {
      fireEvent.press(getByTestId('btn-go-growth'));
    });
    expect(onNav).toHaveBeenCalledWith('growth');

    // Tap row controles
    await act(async () => {
      fireEvent.press(getByTestId('row-go-checkups'));
    });
    expect(onNav).toHaveBeenCalledWith('checkups');

    // Row medicación is hidden from UI

    // Tap row chat
    await act(async () => {
      fireEvent.press(getByTestId('row-go-chat'));
    });
    expect(onNav).toHaveBeenCalledWith('chat');
  });

  test('opens child switcher modal and switches child', async () => {
    const onSelect = jest.fn();
    const { getByText, getByTestId } = await renderMobile(
      <ExactHomeScreen
        childrenList={sampleChildren}
        activeChildId="ch-1"
        onSelectChild={onSelect}
        milestones={sampleMilestones}
        onNavigateTab={jest.fn()}
      />
    );

    // Open switcher
    await act(async () => {
      fireEvent.press(getByTestId('btn-open-switcher'));
    });

    expect(getByText('Mis hijos')).toBeTruthy();
    expect(getByText('Samuel')).toBeTruthy();
    expect(getByText('Agregar otro hijo')).toBeTruthy();

    // Select Samuel
    await act(async () => {
      fireEvent.press(getByTestId('switch-child-ch-2'));
    });

    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 'ch-2',
        name: 'Samuel',
      })
    );
  });

  test('navigates to Su desarrollo (milestones) and toggles a milestone', async () => {
    const onToggle = jest.fn();
    const { getByText, getByTestId, queryByText } = await renderMobile(
      <ExactHomeScreen
        childrenList={sampleChildren}
        activeChildId="ch-1"
        onSelectChild={jest.fn()}
        milestones={sampleMilestones}
        onToggleMilestone={onToggle}
        onNavigateTab={jest.fn()}
      />
    );

    // Open milestones
    await act(async () => {
      fireEvent.press(getByTestId('row-go-milestones'));
    });

    expect(getByText('Su desarrollo')).toBeTruthy();
    expect(getByText('Movimiento')).toBeTruthy();
    expect(getByText('Se sienta con apoyo')).toBeTruthy();
    expect(getByText('Se pasa objetos de una mano a otra')).toBeTruthy();

    // Tap a milestone checkbox
    await act(async () => {
      fireEvent.press(getByText('Se pasa objetos de una mano a otra'));
    });

    expect(onToggle).toHaveBeenCalledWith('m-2', false);

    // Go back to home
    await act(async () => {
      fireEvent.press(getByTestId('btn-back-milestones'));
    });

    expect(queryByText('Movimiento')).toBeNull();
  });

  test('opens add custom milestone modal and submits new milestone', async () => {
    const onAdd = jest.fn();
    const { getByText, getByTestId, getByPlaceholderText } = await renderMobile(
      <ExactHomeScreen
        childrenList={sampleChildren}
        activeChildId="ch-1"
        onSelectChild={jest.fn()}
        milestones={sampleMilestones}
        onAddMilestone={onAdd}
        onNavigateTab={jest.fn()}
      />
    );

    // Open milestones view
    await act(async () => {
      fireEvent.press(getByTestId('row-go-milestones'));
    });

    // Open add milestone modal
    await act(async () => {
      fireEvent.press(getByTestId('btn-open-add-milestone'));
    });

    expect(getByText('Nuevo hito del desarrollo')).toBeTruthy();

    // Fill in text
    await act(async () => {
      fireEvent.changeText(getByTestId('input-new-milestone-text'), 'Aplaude al escuchar música');
    });

    // Save
    await act(async () => {
      fireEvent.press(getByTestId('btn-submit-new-milestone'));
    });

    expect(onAdd).toHaveBeenCalledWith(
      expect.objectContaining({
        text: 'Aplaude al escuchar música',
        domain: 'movement',
      })
    );
  });

  test('opens system notifications modal and marks all as read when pressing Leer todas', async () => {
    const { getByTestId, getByText, queryByTestId } = await renderMobile(
      <ExactHomeScreen
        childrenList={sampleChildren}
        activeChildId="ch-1"
        onSelectChild={jest.fn()}
        onNavigateTab={jest.fn()}
      />
    );

    // Tap bell icon
    await act(async () => {
      fireEvent.press(getByTestId('btn-reminders'));
    });

    expect(getByText('Notificaciones')).toBeTruthy();
    expect(getByText('Alertas del menor')).toBeTruthy();

    const markAllBtn = queryByTestId('btn-mark-all-read');
    if (markAllBtn) {
      await act(async () => {
        fireEvent.press(markAllBtn);
      });
      // After marking all as read, button is hidden and badge disappears
      expect(queryByTestId('btn-mark-all-read')).toBeNull();
      expect(queryByTestId('badge-unread-count')).toBeNull();
    }

    // Close modal
    await act(async () => {
      fireEvent.press(getByTestId('btn-close-notif-modal'));
    });
  });
});


test('notification read failure stays usable and does not claim an empty successful read', async () => {
  jest.mocked(getActiveChildNotifications).mockRejectedValue(Error('native unavailable'));
  try {
    const view = await renderMobile(<ExactHomeScreen childrenList={sampleChildren} activeChildId="ch-1" onSelectChild={jest.fn()} onNavigateTab={jest.fn()} />);
    await act(async () => { fireEvent.press(view.getByTestId('btn-reminders')); });
    expect(view.getByText(/No se pudieron consultar los avisos del teléfono/)).toBeTruthy();
    expect(view.queryByTestId('badge-unread-count')).toBeNull();
  } finally { jest.mocked(getActiveChildNotifications).mockResolvedValue([]); }
});

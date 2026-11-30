import React from 'react';
import { fireEvent, act } from '@testing-library/react-native';
import { renderMobile } from '../../../test/render';
import { ExactVaccinesScreen } from './ExactVaccinesScreen';

jest.mock('@react-native-community/datetimepicker', () => {
  const React = require('react');
  const { View } = require('react-native');
  return function MockDateTimePicker(props: any) {
    return React.createElement(View, { testID: 'mock-datetimepicker', ...props });
  };
});

const sampleAdministrations = [
  {
    id: 'adm-1',
    child_id: 'ch1',
    dose_label: 'CO-PAI-BCG',
    administered_on: '2026-09-02',
    created_at: '2026-09-02T19:14:09Z',
  },
  {
    id: 'adm-2',
    child_id: 'ch1',
    dose_label: 'CO-PAI-HEPB-RN',
    administered_on: '2026-09-02',
    created_at: '2026-09-02T19:19:03Z',
  },
  {
    id: 'adm-3',
    child_id: 'ch1',
    dose_label: 'CO-PAI-PENTA-1',
    administered_on: '2026-09-02',
    created_at: '2026-09-02T19:23:45Z',
  },
  {
    id: 'adm-4',
    child_id: 'ch1',
    dose_label: 'CO-PAI-POLIO-1',
    administered_on: '2026-09-02',
    created_at: '2026-09-02T19:24:05Z',
  },
].map(row=>({...row,confirmation_status:'confirmed'}));

describe('ExactVaccinesScreen', () => {
  test('does not offer unavailable support-photo or PDF/share actions', async () => {
    const view = await renderMobile(<ExactVaccinesScreen childName="Fixture" childAgeMonths={7} administrations={sampleAdministrations} />);
    await act(async () => { fireEvent.press(view.getByTestId('btn-open-card')); });
    expect(view.queryByText('Exportar en PDF')).toBeNull();
    expect(view.queryByLabelText('Compartir')).toBeNull();
    await act(async () => { fireEvent.press(view.getByTestId('btn-back-card')); });
    await act(async () => { fireEvent.press(view.getAllByText('Influenza estacional')[0]); });
    await act(async () => { fireEvent.press(view.getByTestId('btn-apply-from-detail')); });
    expect(view.queryByText('Foto del carné o soporte')).toBeNull();
    expect(view.queryByText('Sin adjunto · puedes guardar el registro')).toBeNull();
    expect(view.getByTestId('btn-submit-vax')).toBeTruthy();
  });
  test('one declared dose advances the register while staying pending verification',async()=>{
    const declaration = {
      ...sampleAdministrations[0],
      confirmation_status: 'draft',
      provenance_type: 'guardian',
      declared_vaccine_code: sampleAdministrations[0].dose_label,
    };
    const {getByText,getByTestId,getAllByText}=await renderMobile(<ExactVaccinesScreen childName="Fixture" administrations={[
      declaration,
      {...declaration,id:'duplicate'},
      {...sampleAdministrations[1],confirmation_status:undefined},
      {...sampleAdministrations[2],confirmation_status:'rejected'},
      {...sampleAdministrations[3],confirmation_status:'draft',provenance_type:'document'},
    ]}/>);
    expect(getByText('1 de 20 dosis registradas')).toBeTruthy();
    expect(getByText('5%')).toBeTruthy();
    expect(getByText('0 verificadas · 1 pendiente de verificación')).toBeTruthy();
    await act(async()=>{fireEvent.press(getByTestId('btn-open-card'));});
    expect(getAllByText(/Declarada por el tutor · Pendiente de verificación/)).toHaveLength(1);
  });

  test('the indicator withholds the percentage while history is unavailable', async () => {
    const view = await renderMobile(<ExactVaccinesScreen childName="Fixture" historyStatus="unavailable" />);
    expect(view.getByText('Avance del registro no disponible')).toBeTruthy();
    expect(view.queryByRole('progressbar')).toBeNull();
    expect(view.queryByText('0%')).toBeNull();
  });

  test('a rejected save keeps the vaccine form and entered notes for retry',async()=>{
    const onSave=jest.fn().mockRejectedValue(Error('No se pudo confirmar el guardado.'));
    const {getByTestId,getByText,getAllByText}=await renderMobile(<ExactVaccinesScreen childName="Fixture" childAgeMonths={7} onSaveAdministration={onSave}/>);
    await act(async()=>{fireEvent.press(getAllByText('Influenza estacional')[0]);});
    await act(async()=>{fireEvent.press(getByTestId('btn-apply-from-detail'));});
    await act(async()=>{fireEvent.changeText(getByTestId('input-vax-notes'),'Synthetic retained note');});
    await act(async()=>{fireEvent.press(getByTestId('btn-submit-vax'));});
    expect(getByText('Registrar vacuna')).toBeTruthy();
    expect(getByTestId('input-vax-notes').props.value).toBe('Synthetic retained note');
    expect(getByText(/No se pudo confirmar el guardado/)).toBeTruthy();
  });
  test('renders calendar with child name, Colombia PAI scheme and real progress bar', async () => {
    const { getByText, getByTestId } = await renderMobile(
      <ExactVaccinesScreen
        childName="Martina"
        childAgeMonths={7}
        administrations={sampleAdministrations}
      />
    );

    expect(getByText('Vacunas')).toBeTruthy();
    expect(getByText('Esquema Colombia · Martina')).toBeTruthy();
    expect(getByText('4 de 20 dosis registradas')).toBeTruthy();
    expect(getByText('20%')).toBeTruthy();
    expect(getByTestId('btn-open-card')).toBeTruthy();
    expect(getByText('Requieren atención')).toBeTruthy();
  });

  test('navigates to Carné Digital and back to calendar', async () => {
    const { getByText, getByTestId, queryByText } = await renderMobile(
      <ExactVaccinesScreen
        childName="Martina"
        childAgeMonths={7}
        administrations={sampleAdministrations}
      />
    );

    // Open card
    await act(async () => {
      fireEvent.press(getByTestId('btn-open-card'));
    });

    expect(getByText('Carné digital')).toBeTruthy();
    expect(getByText('Martina')).toBeTruthy();
    expect(getByText(/Registros ·/)).toBeTruthy();
    expect(queryByText('Exportar en PDF')).toBeNull();
    expect(queryByText('Disponible en Creciendo 1.1')).toBeNull();

    // Go back
    await act(async () => {
      fireEvent.press(getByTestId('btn-back-card'));
    });

    expect(queryByText('Carné digital')).toBeNull();
    expect(getByText('Vacunas')).toBeTruthy();
  });

  test('opens vaccine detail and registers application triggering onSaveAdministration', async () => {
    const onSave = jest.fn().mockResolvedValue(undefined);
    const { getByText, getByTestId, getAllByText } = await renderMobile(
      <ExactVaccinesScreen
        childName="Martina"
        childAgeMonths={7}
        administrations={sampleAdministrations}
        onSaveAdministration={onSave}
      />
    );

    // Click on Influenza estacional
    await act(async () => {
      fireEvent.press(getAllByText('Influenza estacional')[0]);
    });

    expect(getByText('¿Qué previene?')).toBeTruthy();
    expect(getByText('Información relevante')).toBeTruthy();
    expect(getByText('EDAD RECOMENDADA')).toBeTruthy();
    expect(getByText('DOSIS')).toBeTruthy();

    // Tap apply from detail
    await act(async () => {
      fireEvent.press(getByTestId('btn-apply-from-detail'));
    });

    expect(getByText('Registrar vacuna')).toBeTruthy();
    expect(getByText('Fecha de aplicación *')).toBeTruthy();
    expect(getByText('Lugar de aplicación')).toBeTruthy();
    expect(getByText('Observaciones')).toBeTruthy();
    expect(getAllByText('Guardar vacuna')).toHaveLength(1);

    // Fill clinic and observations
    await act(async () => {
      fireEvent.changeText(getByTestId('input-vax-clinic'), 'Hospital San Juan');
      fireEvent.changeText(getByTestId('input-vax-notes'), 'Sin reacciones adversas.');
    });

    // Submit form
    await act(async () => {
      fireEvent.press(getByTestId('btn-submit-vax'));
    });

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        vaccineCode: 'CO-PAI-FLU-1',
        clinic: 'Hospital San Juan',
        notes: 'Sin reacciones adversas.',
      })
    );
  });
});

test('upcoming vaccine details do not invent a twelve-day countdown', async () => {
  const view = await renderMobile(<ExactVaccinesScreen childName="Fixture" childAgeMonths={7} administrations={[]} />);
  await act(async () => { fireEvent.press(view.getAllByText('Influenza estacional')[0]); });
  expect(view.queryByText(/en 12 días/)).toBeNull();
});

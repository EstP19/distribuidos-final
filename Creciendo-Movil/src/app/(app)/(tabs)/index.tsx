import React, { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { Platform, View, StyleSheet } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  ExactHomeScreen,
  ChildItem,
  GrowthMetricsPreview,
  VaccinePreview,
  CheckupPreview,
  MilestoneItem,
  type MilestoneDomain,
} from '../../../screens/dashboard/ExactHomeScreen';
import { supabase } from '../../../services/supabase';
import { useCreciendoTheme } from '../../../ui/semantic-theme';
import { useActiveChild } from '../../../context/ActiveChildContext';
import { StorageService } from '../../../services/storage';
import { getSupabaseClient, getActiveChild } from '../../../modules/platform/supabase-client';
import * as Crypto from 'expo-crypto';
import { MilestoneWriter, parseGuardianMilestones, type GuardianMilestone } from '../../../modules/development/milestone-writer';
import { performScopedRpc, scopedCommandClient } from '../../../modules/platform/scoped-command';
import { childBirthMeasurements } from '../../../modules/onboarding/birth-measurements';
import { growthStore, useGrowthMeasurementsState } from '../../../modules/growth/growth-store';
import type { AnthropometryMeasurement } from '../../../modules/growth/growth-contracts';

function getGrowthPreview(measurements: AnthropometryMeasurement[]): GrowthMetricsPreview | undefined {
  const ordered = [...measurements].sort((left, right) => Date.parse(right.measuredAt) - Date.parse(left.measuredAt));
  const latest = ordered[0];
  if (!latest) return undefined;

  const valueOf = (type: AnthropometryMeasurement['measurementType'], unit: AnthropometryMeasurement['unit']) => {
    const measurement = ordered.find((item) => item.measurementType === type && item.unit === unit);
    return measurement ? Number(measurement.value) : undefined;
  };
  return {
    latestDateLabel: new Date(latest.localDate ?? latest.measuredAt)
      .toLocaleDateString('es-CO', { day: 'numeric', month: 'short', timeZone: 'UTC' }),
    weightKg: valueOf('WEIGHT', 'kg'),
    heightCm: valueOf('LENGTH_HEIGHT', 'cm'),
    headCm: valueOf('HEAD_CIRCUMFERENCE', 'cm'),
  };
}

export const DEFAULT_MILESTONES: MilestoneItem[] = [
  // ✋ MOVIMIENTO
  { id: 'm-mov-1', domain: 'movement', text: 'Sostiene la cabeza erguida.', achieved: false },
  { id: 'm-mov-2', domain: 'movement', text: 'Logra dar la vuelta sobre sí mismo/a.', achieved: false },
  { id: 'm-mov-3', domain: 'movement', text: 'Comienza a desplazarse (gateo o arrastre).', achieved: false },
  { id: 'm-mov-4', domain: 'movement', text: 'Intenta ponerse de pie con apoyo.', achieved: false },
  { id: 'm-mov-5', domain: 'movement', text: 'Da sus primeros pasos.', achieved: false },

  // 💬 COMUNICACIÓN
  { id: 'm-com-1', domain: 'communication', text: 'Emite sus primeros sonidos o gorjeos.', achieved: false },
  { id: 'm-com-2', domain: 'communication', text: 'Responde con sonrisas o risas a los estímulos.', achieved: false },
  { id: 'm-com-3', domain: 'communication', text: 'Usa gestos para expresarse (saludar, señalar).', achieved: false },
  { id: 'm-com-4', domain: 'communication', text: 'Dice sus primeras palabras con sentido.', achieved: false },

  // 👥 INTERACCIÓN Y EMOCIONES
  { id: 'm-int-1', domain: 'interaction', text: 'Muestra interés por las personas a su alrededor.', achieved: false },
  { id: 'm-int-2', domain: 'interaction', text: 'Expresa agrado o molestia con claridad.', achieved: false },
  { id: 'm-int-3', domain: 'interaction', text: 'Busca llamar la atención de sus cuidadores.', achieved: false },
  { id: 'm-int-4', domain: 'interaction', text: 'Reacciona ante la presencia de otros niños/as.', achieved: false },

  // 🔍 EXPLORACIÓN Y JUEGO
  { id: 'm-exp-1', domain: 'exploration', text: 'Sostiene e investiga objetos con sus manos.', achieved: false },
  { id: 'm-exp-2', domain: 'exploration', text: 'Muestra curiosidad por sonidos o juguetes nuevos.', achieved: false },
  { id: 'm-exp-3', domain: 'exploration', text: 'Entiende que los objetos no desaparecen si no los ve.', achieved: false },
  { id: 'm-exp-4', domain: 'exploration', text: 'Intenta imitar acciones simples de los adultos.', achieved: false },

  // 🥣 RUTINAS Y HABITOS
  { id: 'm-rut-1', domain: 'routines', text: 'Acepta probar sus primeros alimentos sólidos.', achieved: false },
  { id: 'm-rut-2', domain: 'routines', text: 'Intenta comer por sí solo/a con sus manos.', achieved: false },
  { id: 'm-rut-3', domain: 'routines', text: 'Establece una rutina de descanso más regular.', achieved: false },
];

export function calculateNextPediatricCheckup(birthDateStr?: string): CheckupPreview {
  if (!birthDateStr) {
    return {
      title: 'Control de crecimiento',
      dateLabel: 'Pendiente de agendar',
    };
  }

  const birthDate = new Date(birthDateStr);
  if (isNaN(birthDate.getTime())) {
    return {
      title: 'Control de crecimiento',
      dateLabel: 'Pendiente de agendar',
    };
  }

  const now = new Date();
  const CHECKUP_SCHEDULE_MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 18, 24, 30, 36, 48, 60, 72, 84];

  let targetMonth = CHECKUP_SCHEDULE_MONTHS[0];
  let targetDate = new Date(birthDate);

  for (const m of CHECKUP_SCHEDULE_MONTHS) {
    const candidateDate = new Date(birthDate);
    candidateDate.setMonth(birthDate.getMonth() + m);
    if (candidateDate > now) {
      targetMonth = m;
      targetDate = candidateDate;
      break;
    }
  }

  if (targetDate <= now) {
    const diffMonths = Math.ceil((now.getTime() - birthDate.getTime()) / (30.4375 * 24 * 60 * 60 * 1000));
    targetMonth = diffMonths + 1;
    targetDate = new Date(birthDate);
    targetDate.setMonth(birthDate.getMonth() + targetMonth);
  }

  let title = `Control de ${targetMonth} meses`;
  if (targetMonth === 1) title = 'Control de 1 mes';
  else if (targetMonth === 12) title = 'Control de 12 meses (1 año)';
  else if (targetMonth === 18) title = 'Control de 18 meses (1 año y medio)';
  else if (targetMonth === 24) title = 'Control de 24 meses (2 años)';
  else if (targetMonth === 30) title = 'Control de 30 meses (2 años y medio)';
  else if (targetMonth === 36) title = 'Control de 3 años';
  else if (targetMonth === 48) title = 'Control de 4 años';
  else if (targetMonth === 60) title = 'Control de 5 años';
  else if (targetMonth % 12 === 0) title = `Control de ${targetMonth / 12} años`;

  const diffMs = targetDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  const dayOfWeek = targetDate.toLocaleDateString('es-ES', { weekday: 'long' });
  const day = targetDate.getDate();
  const monthName = targetDate.toLocaleDateString('es-ES', { month: 'long' });
  const capDayOfWeek = dayOfWeek.charAt(0).toUpperCase() + dayOfWeek.slice(1);

  let relative = `en ${diffDays} días`;
  if (diffDays === 0) relative = 'hoy';
  else if (diffDays === 1) relative = 'mañana';
  else if (diffDays < 0) relative = `hace ${Math.abs(diffDays)} días`;

  return {
    title,
    dateLabel: `${capDayOfWeek} ${day} de ${monthName} · ${relative}`,
  };
}

export const COLOMBIA_PAI_SCHEDULE = [
  // 0 meses (Recién nacido)
  { id: 'co-bcg', code: 'CO-PAI-BCG', name: 'BCG', doseLabel: 'Única', targetAgeMonths: 0, ageWindowLabel: 'Recién nacido' },
  { id: 'co-hepb-rn', code: 'CO-PAI-HEPB-RN', name: 'Hepatitis B', doseLabel: 'Recién nacido', targetAgeMonths: 0, ageWindowLabel: 'Primeras 12 horas' },
  // 2 meses
  { id: 'co-penta-1', code: 'CO-PAI-PENTA-1', name: 'Pentavalente', doseLabel: '1.ª dosis', targetAgeMonths: 2, ageWindowLabel: '2 meses' },
  { id: 'co-polio-1', code: 'CO-PAI-POLIO-1', name: 'Polio', doseLabel: '1.ª dosis', targetAgeMonths: 2, ageWindowLabel: '2 meses' },
  { id: 'co-rota-1', code: 'CO-PAI-ROTA-1', name: 'Rotavirus', doseLabel: '1.ª dosis', targetAgeMonths: 2, ageWindowLabel: '2 meses' },
  { id: 'co-neumo-1', code: 'CO-PAI-NEUMO-1', name: 'Neumococo', doseLabel: '1.ª dosis', targetAgeMonths: 2, ageWindowLabel: '2 meses' },
  // 4 meses
  { id: 'co-penta-2', code: 'CO-PAI-PENTA-2', name: 'Pentavalente', doseLabel: '2.ª dosis', targetAgeMonths: 4, ageWindowLabel: '4 meses' },
  { id: 'co-polio-2', code: 'CO-PAI-POLIO-2', name: 'Polio', doseLabel: '2.ª dosis', targetAgeMonths: 4, ageWindowLabel: '4 meses' },
  { id: 'co-rota-2', code: 'CO-PAI-ROTA-2', name: 'Rotavirus', doseLabel: '2.ª dosis', targetAgeMonths: 4, ageWindowLabel: '4 meses' },
  { id: 'co-neumo-2', code: 'CO-PAI-NEUMO-2', name: 'Neumococo', doseLabel: '2.ª dosis', targetAgeMonths: 4, ageWindowLabel: '4 meses' },
  // 6 meses
  { id: 'co-penta-3', code: 'CO-PAI-PENTA-3', name: 'Pentavalente', doseLabel: '3.ª dosis', targetAgeMonths: 6, ageWindowLabel: '6 meses' },
  { id: 'co-polio-3', code: 'CO-PAI-POLIO-3', name: 'Polio', doseLabel: '3.ª dosis', targetAgeMonths: 6, ageWindowLabel: '6 meses' },
  // 6 a 8 meses / 7 meses
  { id: 'co-flu-1', code: 'CO-PAI-FLU-1', name: 'Influenza estacional', doseLabel: '1.ª dosis', targetAgeMonths: 7, ageWindowLabel: 'Ventana 6–8 meses' },
  { id: 'co-flu-2', code: 'CO-PAI-FLU-2', name: 'Influenza estacional', doseLabel: '2.ª dosis', targetAgeMonths: 8, ageWindowLabel: 'Ventana 7–9 meses' },
  // 12 meses
  { id: 'co-srp-1', code: 'CO-PAI-SRP-1', name: 'Triple viral (SRP)', doseLabel: '1.ª dosis', targetAgeMonths: 12, ageWindowLabel: 'A partir de los 12 meses' },
  { id: 'co-neumo-ref', code: 'CO-PAI-NEUMO-REF', name: 'Neumococo', doseLabel: 'Refuerzo', targetAgeMonths: 12, ageWindowLabel: '12 meses' },
  { id: 'co-hepa', code: 'CO-PAI-HEPA', name: 'Hepatitis A', doseLabel: 'Dosis única', targetAgeMonths: 12, ageWindowLabel: '12 meses' },
  { id: 'co-vari-1', code: 'CO-PAI-VARI-1', name: 'Varicela', doseLabel: '1.ª dosis', targetAgeMonths: 12, ageWindowLabel: 'A partir de los 12 meses' },
  // 18 meses
  { id: 'co-fa', code: 'CO-PAI-FA', name: 'Fiebre amarilla', doseLabel: 'Dosis única', targetAgeMonths: 18, ageWindowLabel: '18 meses' },
  { id: 'co-dtp-ref1', code: 'CO-PAI-DTP-REF1', name: 'DPT', doseLabel: '1.er refuerzo', targetAgeMonths: 18, ageWindowLabel: '18 meses' },
  { id: 'co-polio-ref1', code: 'CO-PAI-POLIO-REF1', name: 'Polio', doseLabel: '1.er refuerzo', targetAgeMonths: 18, ageWindowLabel: '18 meses' },
  // 5 años
  { id: 'co-dtp-ref2', code: 'CO-PAI-DTP-REF2', name: 'DPT', doseLabel: '2.º refuerzo', targetAgeMonths: 60, ageWindowLabel: '5 años' },
  { id: 'co-polio-ref2', code: 'CO-PAI-POLIO-REF2', name: 'Polio', doseLabel: '2.º refuerzo', targetAgeMonths: 60, ageWindowLabel: '5 años' },
  { id: 'co-srp-2', code: 'CO-PAI-SRP-2', name: 'Triple viral (SRP)', doseLabel: '2.ª dosis', targetAgeMonths: 60, ageWindowLabel: '5 años' },
];

export function calculateNextVaccineForChild(
  birthDateStr?: string,
  administeredCodes: Set<string> = new Set()
): VaccinePreview | undefined {
  if (!birthDateStr) return undefined;
  const birth = new Date(birthDateStr);
  if (isNaN(birth.getTime())) return undefined;

  const now = new Date();

  // Filtrar las vacunas del esquema PAI que aún no se han administrado
  const pending = COLOMBIA_PAI_SCHEDULE.filter((v) => {
    return (
      !administeredCodes.has(v.code) &&
      !administeredCodes.has(v.name) &&
      !administeredCodes.has(v.id) &&
      !administeredCodes.has(`${v.name} · ${v.doseLabel}`)
    );
  });

  if (pending.length === 0) {
    return undefined;
  }

  // Ordenar por edad meta ascendente
  const sorted = [...pending].sort((a, b) => a.targetAgeMonths - b.targetAgeMonths);
  const nextVax = sorted[0];

  const targetDate = new Date(birth);
  targetDate.setMonth(birth.getMonth() + nextVax.targetAgeMonths);

  const diffMs = targetDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  let recommendedWindow = `Ventana recomendada: ${nextVax.ageWindowLabel} · ${nextVax.doseLabel}`;
  let daysRemaining = diffDays;

  if (diffDays < 0) {
    daysRemaining = 0;
    recommendedWindow = `Vacuna prioritaria · debió aplicarse a los ${nextVax.ageWindowLabel}`;
  } else if (diffDays === 0) {
    daysRemaining = 0;
    recommendedWindow = `Ventana recomendada: ${nextVax.ageWindowLabel} · ¡Toca hoy!`;
  }

  return {
    name: nextVax.name,
    recommendedWindow,
    daysRemaining,
  };
}

export default function DashboardTabRoute(): React.JSX.Element {
  const router = useRouter();
  const theme = useCreciendoTheme();
  const { activeChild, setActiveChild } = useActiveChild();
  const isWeb = Platform.OS === 'web';
  const webGrowth = useGrowthMeasurementsState(isWeb);
  const guardianId = getSupabaseClient().getSession()?.guardianId;
  const childId = activeChild?.id;
  const careSpaceId = activeChild?.careSpaceId;
  useFocusEffect(useCallback(() => {
    if (isWeb && guardianId && childId && careSpaceId) void growthStore.loadFromSupabase();
  }, [isWeb, guardianId, childId, careSpaceId]));

  const [childrenList, setChildrenList] = useState<ChildItem[]>([]);
  const [currentChildId, setCurrentChildId] = useState<string>('');
  const [growthMetrics, setGrowthMetrics] = useState<GrowthMetricsPreview | undefined>();
  const [nextVaccine, setNextVaccine] = useState<VaccinePreview | undefined>();
  const [nextCheckup, setNextCheckup] = useState<CheckupPreview | undefined>();
  const [milestones, setMilestones] = useState<MilestoneItem[]>(DEFAULT_MILESTONES);
  const customMilestoneAttempts = useRef(new Map<string,string>());
  const milestoneWriter = useMemo(()=>new MilestoneWriter({
    scope:()=>{const session=getSupabaseClient().getSession(),child=getActiveChild();return session&&child?{actor:session.guardianId,childId:child.childId,careSpaceId:child.careSpaceId}:null;},
    hash:value=>Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256,value),randomId:()=>Crypto.randomUUID(),
    now:()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');},
    latest:async(scope,title)=>{const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);try{
      const result=await scopedCommandClient(getSupabaseClient()).from('development_observations').select('id').eq('child_id',scope.childId).eq('care_space_id',scope.careSpaceId).eq('title',title).order('created_at',{ascending:false}).limit(1).abortSignal(controller.signal);
      if(result.error)throw Error('No se pudo cargar el último registro del hito.');return result.data?.[0]?.id??null;
    }finally{clearTimeout(timer);}},
    rpc:(name,args)=>performScopedRpc(getSupabaseClient(),name,args),
  }),[]);


  // 1. Cargar lista real de hijos desde Supabase para el tutor autenticado
  const loadChildren = useCallback(async () => {
    try {
      const activeUserId = getSupabaseClient().getSession()?.guardianId;
      if (!activeUserId) return;

      let query = supabase.from('children').select('*').eq('status', 'active');

      if (activeUserId) {
        const { data: memberSpaces, error: membershipError } = await supabase
          .from('care_space_members')
          .select('care_space_id')
          .eq('user_id', activeUserId);

        if (membershipError || getSupabaseClient().getSession()?.guardianId !== activeUserId) return;

        const careSpaceIds = memberSpaces ? memberSpaces.map((m) => m.care_space_id) : [];

        if (careSpaceIds.length > 0) {
          query = query.or(
            `created_by.eq.${activeUserId},care_space_id.in.(${careSpaceIds.map((id) => `"${id}"`).join(',')})`
          );
        } else {
          query = query.eq('created_by', activeUserId);
        }
      }

      const { data: dbChildren, error } = await query.order('created_at', { ascending: false });

      // Empty data is meaningful only after an authorized, current successful read.
      // Tabs can remain mounted while deletion/sign-out has already opened welcome.
      if (error || !Array.isArray(dbChildren) || getSupabaseClient().getSession()?.guardianId !== activeUserId) return;

      if (dbChildren && dbChildren.length > 0) {
        const mapped: ChildItem[] = await Promise.all(
          dbChildren.map(async (c, idx) => {
            const name = c.given_names || 'Hijo';
            const birthDate = c.date_of_birth || '2026-01-01';
            const b = new Date(birthDate);
            const now = new Date();
            const diffMs = now.getTime() - b.getTime();
            const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
            const months = Math.floor(diffDays / 30.4375);
            const daysRem = Math.floor(diffDays % 30.4375);

            let ageText = `${months} meses`;
            if (months >= 12) {
              const yrs = Math.floor(months / 12);
              const mRem = months % 12;
              ageText = `${yrs} ${yrs === 1 ? 'año' : 'años'}${mRem > 0 ? ` y ${mRem} m` : ''}`;
            } else if (daysRem > 0) {
              ageText = `${months} meses y ${daysRem} días`;
            }

            const colors = ['#3F7172', '#2E5657', '#69A6AF', '#F59E0B', '#10B981'];


            return {
              id: c.id,
              careSpaceId: c.care_space_id,
              name,
              birthDate,
              avatarLetter: name[0].toUpperCase(),
              ageFormatted: ageText,
              healthSubtitle: idx === 0 ? 'vacuna en 12 días' : 'al día',
              themeColor: colors[idx % colors.length],

            };
          })
        );

        if (getSupabaseClient().getSession()?.guardianId !== activeUserId) return;
        setChildrenList(mapped);

        // Seleccionar hijo activo
        if (!currentChildId && mapped.length > 0) {
          const selected = activeChild && activeChild.id
            ? mapped.find((c) => c.id === activeChild.id) || mapped[0]
            : mapped[0];

          if (selected) {
            setCurrentChildId(selected.id);
            if (!activeChild) {
              setActiveChild({
                id: selected.id,
                careSpaceId: selected.careSpaceId,
                firstName: selected.name,
                lastName: '',
                birthDate: selected.birthDate,
                sex: 'male',
                avatarUrl: selected.avatarUrl,
              } as any);
            }
          }
        }
      } else {
        // Usuario sin hijos creados todavía o que los eliminó todos
        setChildrenList([]);
        setCurrentChildId('');
        setGrowthMetrics(undefined);
        setNextVaccine(undefined);
        setNextCheckup(undefined);
        setMilestones([]);
        setActiveChild(null as any);
        void StorageService.removeItem('active_child');
        void StorageService.removeItem('active_child_id');
        void StorageService.removeItem('onboarding_draft');
        router.replace('/(onboarding)/child-identity' as any);
      }
    } catch (err) {
      console.warn('No se pudo cargar la lista de hijos.');
    }
  }, [activeChild, currentChildId, router, setActiveChild]);

  useEffect(() => {
    void loadChildren();
  }, [loadChildren]);

  useEffect(() => {
    let owner = getSupabaseClient().getSession()?.guardianId;
    return getSupabaseClient().onAuthStateChange((_event, session) => {
      if (owner !== session?.guardianId) {
        owner = session?.guardianId;
        setChildrenList([]);
        setCurrentChildId('');
        setGrowthMetrics(undefined);
        setNextVaccine(undefined);
        setNextCheckup(undefined);
        setMilestones([]);
      }
    });
  }, []);

  // 2. Cargar datos en vivo de Crecimiento, Vacunas y Controles para el hijo activo
  const loadDashboardData = useCallback(async (childId: string, currentChildBirthDate?: string) => {
    if (!childId) return;

    try {
      if (!isWeb) {
        const { data: meas } = await supabase
          .from('anthropometric_measurements')
          .select('*')
          .eq('child_id', childId)
          .order('occurred_at', { ascending: false });

        if (meas && meas.length > 0) {
          const latestWeight = meas.find((m) => m.measurement_type === 'weight');
          const latestHeight = meas.find(
            (m) => m.measurement_type === 'standing_height' || m.measurement_type === 'recumbent_length'
          );
          const latestHead = meas.find((m) => m.measurement_type === 'head_circumference');

          const latestMeasDate = new Date(meas[0].occurred_at || meas[0].local_date);
          const day = latestMeasDate.getDate();
          const monthShort = latestMeasDate.toLocaleString('es-ES', { month: 'short' });

          setGrowthMetrics({
            latestDateLabel: `${day} ${monthShort}`,
            weightKg: latestWeight ? Number(latestWeight.normalized_value || latestWeight.original_value) : undefined,
            heightCm: latestHeight ? Number(latestHeight.normalized_value || latestHeight.original_value) : undefined,
            headCm: latestHead ? Number(latestHead.normalized_value || latestHead.original_value) : undefined,
          });
        } else {
          // Fallback a las medidas guardadas en metadata local o en la tabla children
          const localMeta = await StorageService.getItem<any>(`child_profile_${childId}`).catch(() => null);
          const { data: childRow } = await supabase
            .from('children')
            .select('birth_weight_grams, birth_length_cm, birth_head_circumference_cm, date_of_birth')
            .eq('id', childId)
            .single();

          const { birthWeightKg: wKg, birthHeightCm: hCm, birthHeadCm: headCm } = childBirthMeasurements(childRow ?? {}, localMeta);

          if (wKg || hCm || headCm) {
            const bDate = new Date(childRow?.date_of_birth || localMeta?.birthDate || Date.now());
            const day = bDate.getDate();
            const monthShort = bDate.toLocaleString('es-ES', { month: 'short' });

            setGrowthMetrics({
              latestDateLabel: `${day} ${monthShort}`,
              weightKg: wKg,
              heightCm: hCm,
              headCm: headCm,
            });
          } else {
            setGrowthMetrics(undefined);
          }
        }
      }

      // 2b. Vacunas en vivo dinámicas según esquema PAI y fecha de nacimiento
      const { data: vaxList } = await supabase
        .from('vaccine_administrations')
        .select('dose_label')
        .eq('child_id', childId);

      const administeredCodes = new Set((vaxList || []).map((v) => v.dose_label));
      const effectiveBirthDate = currentChildBirthDate || activeChild?.birthDate;
      const vaxPreview = calculateNextVaccineForChild(effectiveBirthDate, administeredCodes);
      setNextVaccine(vaxPreview);

      // 2c. Próximo control calculado automáticamente por fecha de nacimiento
      const { data: checkupsData } = await supabase
        .from('development_observations')
        .select('*')
        .eq('child_id', childId)
        .eq('domain', 'general')
        .order('observed_on', { ascending: false })
        .limit(1);

      if (checkupsData && checkupsData.length > 0) {
        const obsDate = new Date(checkupsData[0].observed_on);
        if (obsDate >= new Date()) {
          setNextCheckup({
            title: checkupsData[0].title || 'Control pediátrico',
            dateLabel: `Agendado ${checkupsData[0].observed_on}`,
          });
        } else {
          setNextCheckup(calculateNextPediatricCheckup(effectiveBirthDate));
        }
      } else {
        setNextCheckup(calculateNextPediatricCheckup(effectiveBirthDate));
      }

      const actor=getSupabaseClient().getSession()?.guardianId;
      const {data:milestoneObs,error:milestoneError}=await supabase.from('development_observations')
        .select('title,observation,created_at,observed_on').eq('child_id',childId).like('title','Hito:%').order('created_at',{ascending:false});
      if(getSupabaseClient().getSession()?.guardianId!==actor||getActiveChild()?.childId!==childId)return;
      if(milestoneError)throw Error('No se pudieron cargar los hitos.');
      const saved=new Map(parseGuardianMilestones(milestoneObs??[]).map(m=>[m.id,m]));
      const cached=await StorageService.getItem<MilestoneItem[]>('milestones_'+childId);
      if(getSupabaseClient().getSession()?.guardianId!==actor||getActiveChild()?.childId!==childId)return;
      const defaults=DEFAULT_MILESTONES.map(m=>saved.has(m.id)?{...m,...saved.get(m.id)}:m);
      const custom=[...saved.values()].filter(m=>m.isCustom&&!m.deleted);
      const localDrafts=(Array.isArray(cached)?cached:[]).filter(m=>m.isCustom&&!saved.has(m.id)).map(m=>({...m,achieved:false,achievedAt:undefined}));
      setMilestones([...defaults,...custom,...localDrafts]);

    } catch (err) {
      console.warn('No se pudieron cargar los datos del inicio.');
    }
  }, [activeChild?.birthDate, isWeb]);

  useEffect(() => {
    if (currentChildId) {
      const selectedChild = childrenList.find((c) => c.id === currentChildId);
      void loadDashboardData(currentChildId, selectedChild?.birthDate);
    }
  }, [currentChildId, childrenList, loadDashboardData]);

  // Cambiar niño activo
  const handleSelectChild = useCallback(
    (child: ChildItem) => {
      setCurrentChildId(child.id);
      setActiveChild({
        id: child.id,
        careSpaceId: child.careSpaceId,
        firstName: child.name,
        lastName: '',
        birthDate: child.birthDate,
        sex: 'male',
      } as any);
    },
    [setActiveChild]
  );

  const persistMilestone=useCallback(async(value:GuardianMilestone)=>{
    const child=childrenList.find(c=>c.id===currentChildId),actor=getSupabaseClient().getSession()?.guardianId;
    if(!child||!actor)throw Error('Selecciona un niño con acceso vigente.');
    await milestoneWriter.save({childId:child.id,careSpaceId:child.careSpaceId},value);
    if(getSupabaseClient().getSession()?.guardianId!==actor||getActiveChild()?.childId!==child.id)throw Error('El niño activo cambió.');
    const updated=value.deleted?milestones.filter(m=>m.id!==value.id):milestones.some(m=>m.id===value.id)?milestones.map(m=>m.id===value.id?{...value,achievedAt:value.achieved?new Date().toISOString():undefined}:m):[...milestones,value];
    setMilestones(updated);
    void StorageService.setItem('milestones_'+child.id,updated).catch(()=>undefined);
  },[childrenList,currentChildId,milestones,milestoneWriter]);

  // Marcar/desmarcar hito — persiste en Supabase + cache local
  const handleToggleMilestone = useCallback(async(id:string,currentAchieved:boolean)=>{
    const item=milestones.find(m=>m.id===id);if(!item)throw Error('El hito ya no está disponible.');
    await persistMilestone({...item,achieved:!currentAchieved});
  },[milestones,persistMilestone]);

  // Agregar hito personalizado — persiste en Supabase + cache local
  const handleAddMilestone = useCallback(async(newM:{text:string;domain:MilestoneDomain})=>{
    const actor=getSupabaseClient().getSession()?.guardianId;
    if(!actor||!currentChildId)throw Error('Selecciona un niño con acceso vigente.');
    const fingerprint=await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256,JSON.stringify({actor,child:currentChildId,...newM}));
    let id=customMilestoneAttempts.current.get(fingerprint);
    if(!id){
      if(customMilestoneAttempts.current.size>=32)throw Error('Cierra y vuelve a abrir el formulario.');
      id='custom-milestone:'+Crypto.randomUUID();customMilestoneAttempts.current.set(fingerprint,id);
    }
    await persistMilestone({id,text:newM.text,domain:newM.domain,achieved:false,isCustom:true});
    customMilestoneAttempts.current.delete(fingerprint);
  },[currentChildId,persistMilestone]);

  // Eliminar hito personalizado
  const handleDeleteMilestone = useCallback(async(id:string)=>{
    const item=milestones.find(m=>m.id===id);if(!item?.isCustom)throw Error('Solo puedes retirar hitos personalizados.');
    await persistMilestone({...item,deleted:true});
  },[milestones,persistMilestone]);

  // Navegación entre módulos
  const handleNavigateTab = useCallback(
    (tab: 'vaccines' | 'growth' | 'checkups' | 'medications' | 'chat' | 'profile') => {
      if (tab === 'vaccines') router.push('/(app)/(tabs)/vaccines');
      else if (tab === 'growth') router.push('/(app)/(tabs)/growth');
      else if (tab === 'checkups') router.push('/(app)/(tabs)/checkups');
      else if (tab === 'medications') router.push('/(app)/(tabs)/medications');
      else if (tab === 'chat') router.push('/(app)/(tabs)/chat');
      else if (tab === 'profile') router.push('/(app)/(tabs)/profile');
    },
    [router]
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ExactHomeScreen
        childrenList={childrenList}
        activeChildId={currentChildId}
        onSelectChild={handleSelectChild}
        growthMetrics={isWeb ? (
          childId === currentChildId && webGrowth.scopeKey === `${guardianId}|${careSpaceId}|${childId}|anthropometry.v1`
            ? getGrowthPreview(webGrowth.measurements)
            : undefined
        ) : growthMetrics}
        growthStatusLabel={isWeb && childId && (
          webGrowth.status === 'error' ? 'No disponible' :
          webGrowth.status !== 'ready' ? 'Cargando…' : undefined
        ) || undefined}
        nextVaccine={nextVaccine}
        nextCheckup={nextCheckup}
        milestones={milestones}
        onToggleMilestone={handleToggleMilestone}
        onAddMilestone={handleAddMilestone}
        onDeleteMilestone={handleDeleteMilestone}
        onNavigateTab={handleNavigateTab}
        onAddChild={() => router.push('/(app)/children/new')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

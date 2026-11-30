import { AppAlert } from '@/ui/app-dialog-store';
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import * as Crypto from 'expo-crypto';
import { CheckupWriter } from '../../../modules/checkups/checkup-writer';
import { growthStore } from '../../../modules/growth/growth-store';
import { getActiveChild, getSupabaseClient } from '../../../modules/platform/supabase-client';
import { useFocusEffect } from 'expo-router';
import {
  ExactCheckupsScreen,
  CheckupRecord,
  TimelineEvent,
} from '../../../screens/checkups/ExactCheckupsScreen';
import { supabase } from '../../../services/supabase';
import { useCreciendoTheme } from '../../../ui/semantic-theme';
import { useActiveChild } from '../../../context/ActiveChildContext';
import { StorageService } from '../../../services/storage';
import {
  scheduleCheckupReminder,
  isCheckupReminderActive,
} from '../../../modules/reminders/notification-service';

export default function CheckupsTabRoute(): React.JSX.Element {
  const theme = useCreciendoTheme();
  const { activeChild, childrenList } = useActiveChild();

  const [checkups, setCheckups] = useState<CheckupRecord[]>([]);
  const [measurements, setMeasurements] = useState<any[]>([]);
  const [vaccines, setVaccines] = useState<any[]>([]);
  const [observations, setObservations] = useState<any[]>([]);
  const [milestones, setMilestones] = useState<any[]>([]);
  const [birthData, setBirthData] = useState<any>(null);
  const [isReminderActive, setIsReminderActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Determinar el niño activo exclusivamente desde el contexto o lista de hijos del usuario
  const currentChild = activeChild || (childrenList.length > 0 ? childrenList[0] : null);
  const childId = currentChild?.id || null;
  const careSpaceId = currentChild?.careSpaceId || '';
  const childName = currentChild?.firstName || 'Bebé';
  const writer = useMemo(() => new CheckupWriter({
    getScope: () => {
      const session = getSupabaseClient().getSession();
      const active = getActiveChild();
      return session?.guardianId && active && active.childId === childId && active.careSpaceId === careSpaceId
        ? { actorId: session.guardianId, childId: active.childId, careSpaceId: active.careSpaceId } : null;
    },
    rpc: async (name, args) => { const result = await supabase.rpc(name, args); return { data: result.data, error: result.error }; },
    addMeasurement: (input) => growthStore.addMeasurement(input),
    hash: (value) => Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, value),
    randomId: () => Crypto.randomUUID(),
  }), [childId, careSpaceId]);
  const childBirthDate = currentChild?.birthDate || '2026-01-01';

  // Calcular meses de edad del menor según su fecha real de nacimiento
  const childAgeMonths = useMemo(() => {
    if (!childBirthDate) return 0;
    const b = new Date(childBirthDate);
    if (isNaN(b.getTime())) return 0;
    const now = new Date();
    let months = (now.getFullYear() - b.getFullYear()) * 12 + (now.getMonth() - b.getMonth());
    if (now.getDate() < b.getDate()) months -= 1;
    return Math.max(0, months);
  }, [childBirthDate]);

  // Cargar datos 100% REALES desde Supabase para ESTE niño
  const loadAllData = useCallback(async (targetChildId: string) => {
    if (!targetChildId) {
      setCheckups([]);
      setMeasurements([]);
      setVaccines([]);
      setObservations([]);
      setMilestones([]);
      setBirthData(null);
      return;
    }

    setIsLoading(true);
    try {
      // 0. Cargar primero de caché local para respuesta inmediata
      const cachedVax = await StorageService.getItem<any[]>(`vax_cache_${targetChildId}`);
      const cachedMeas = await StorageService.getItem<any[]>(`growth_cache_${targetChildId}`);
      const cachedMilestones = await StorageService.getItem<any[]>(`milestones_${targetChildId}`);
      const localMeta = await StorageService.getItem<any>(`child_profile_${targetChildId}`).catch(() => null);
      const onboardingDraft = await StorageService.getItem<any>('onboarding_draft').catch(() => null);

      if (cachedMilestones && Array.isArray(cachedMilestones)) {
        setMilestones(cachedMilestones);
      } else {
        setMilestones([]);
      }

      // 1. Datos del niño y nacimiento desde public.children
      const { data: cData } = await supabase
        .from('children')
        .select('*')
        .eq('id', targetChildId)
        .single();

      // 2. Mediciones somatométricas de este niño
      const { data: measData } = await supabase
        .from('anthropometric_measurements')
        .select('*')
        .eq('child_id', targetChildId)
        .order('occurred_at', { ascending: false });

      const allMeas = [...(measData || [])];
      if (cachedMeas && Array.isArray(cachedMeas)) {
        cachedMeas.forEach((cm: any) => {
          const cmType =
            cm.measurementType === 'WEIGHT'
              ? 'weight'
              : cm.measurementType === 'HEAD_CIRCUMFERENCE'
              ? 'head_circumference'
              : 'standing_height';
          const cmDate = cm.measuredAt;
          if (
            !allMeas.some(
              (m) =>
                (m.id && cm.id && m.id === cm.id) ||
                (m.measurement_type === cmType &&
                  (m.occurred_at === cmDate || m.local_date === cmDate?.slice(0, 10)))
            )
          ) {
            allMeas.push({
              id: cm.id,
              child_id: cm.childId,
              care_space_id: cm.careSpaceId,
              measurement_type: cmType,
              original_value: cm.value,
              normalized_value: cm.value,
              occurred_at: cm.measuredAt,
              local_date: cm.measuredAt?.slice(0, 10),
              provenance_type: cm.source === 'CLINICIAN_ENTRY' ? 'professional' : 'guardian',
            });
          }
        });
      }
      setMeasurements(allMeas);

      // Calcular birthData con fallbacks desde cData, localMeta, onboardingDraft y anthropometric_measurements
      const birthMeas = allMeas.filter(
        (m) =>
          m.local_date === cData?.date_of_birth ||
          m.idempotency_key?.includes('birth_') ||
          m.notes?.toLowerCase().includes('nacer')
      );
      const birthW = birthMeas.find((m) => m.measurement_type === 'weight');
      const birthH = birthMeas.find(
        (m) => m.measurement_type === 'standing_height' || m.measurement_type === 'recumbent_length'
      );
      const birthHc = birthMeas.find((m) => m.measurement_type === 'head_circumference');

      const weightGrams =
        cData?.birth_weight_grams ||
        (cData?.birth_weight_kg ? Math.round(Number(cData.birth_weight_kg) * 1000) : undefined) ||
        (localMeta?.birthWeightKg ? Math.round(Number(localMeta.birthWeightKg) * 1000) : undefined) ||
        (localMeta?.birthWeightGrams ? Number(localMeta.birthWeightGrams) : undefined) ||
        (onboardingDraft?.birthWeightGrams ? Number(onboardingDraft.birthWeightGrams) : undefined) ||
        (onboardingDraft?.birthWeightKg ? Math.round(Number(onboardingDraft.birthWeightKg) * 1000) : undefined) ||
        (birthW ? Math.round(Number(birthW.normalized_value) * 1000) : undefined);

      const lengthCm =
        cData?.birth_height_cm ||
        cData?.birth_length_cm ||
        cData?.birth_height ||
        cData?.length_cm ||
        localMeta?.birthHeightCm ||
        onboardingDraft?.birthHeightCm ||
        (birthH ? Number(birthH.normalized_value) : undefined);

      const headCm =
        cData?.birth_head_cm ||
        cData?.birth_head_circumference_cm ||
        cData?.birth_head ||
        cData?.head_circumference_cm ||
        localMeta?.birthHeadCm ||
        onboardingDraft?.birthHeadCm ||
        (birthHc ? Number(birthHc.normalized_value) : undefined);

      const bloodType = cData?.blood_type || localMeta?.bloodType;

      // Recopilar alergias registradas en onboarding o perfil
      const rawAllergies: string[] = [];
      if (Array.isArray(cData?.allergies)) rawAllergies.push(...cData.allergies);
      else if (typeof cData?.allergies === 'string' && cData.allergies.trim()) rawAllergies.push(cData.allergies.trim());
      if (Array.isArray(localMeta?.allergies)) rawAllergies.push(...localMeta.allergies);
      else if (typeof localMeta?.allergies === 'string' && localMeta.allergies.trim()) rawAllergies.push(localMeta.allergies.trim());
      if (Array.isArray(onboardingDraft?.allergies)) rawAllergies.push(...onboardingDraft.allergies);
      else if (typeof onboardingDraft?.allergies === 'string' && onboardingDraft.allergies.trim()) rawAllergies.push(onboardingDraft.allergies.trim());

      // Recopilar acontecimientos / antecedentes registrados en onboarding o perfil
      const rawEventsNotes: string[] = [];
      if (cData?.medical_history) rawEventsNotes.push(cData.medical_history);
      if (cData?.notes) rawEventsNotes.push(cData.notes);
      if (localMeta?.medicalHistory) rawEventsNotes.push(localMeta.medicalHistory);
      if (localMeta?.antecedentes) rawEventsNotes.push(localMeta.antecedentes);
      if (localMeta?.acontecimientos) rawEventsNotes.push(localMeta.acontecimientos);
      if (onboardingDraft?.medicalHistory) rawEventsNotes.push(onboardingDraft.medicalHistory);

      // Asegurar que allMeas incluya las medidas del nacimiento para que se visualicen en crecimiento
      const birthDateStr = cData?.date_of_birth || localMeta?.birthDate || onboardingDraft?.birthDate || childBirthDate;
      const birthIso = birthDateStr ? `${birthDateStr}T12:00:00Z` : new Date().toISOString();

      if (weightGrams && !allMeas.some((m) => m.measurement_type === 'weight' && (m.local_date === birthDateStr || m.id?.includes('birth_')))) {
        allMeas.push({
          id: `birth_w_${targetChildId}`,
          child_id: targetChildId,
          care_space_id: cData?.care_space_id || careSpaceId,
          measurement_type: 'weight',
          original_value: Number((weightGrams / 1000).toFixed(2)),
          normalized_value: Number((weightGrams / 1000).toFixed(2)),
          occurred_at: birthIso,
          local_date: birthDateStr,
          provenance_type: 'guardian',
          notes: 'Peso al nacer',
        });
      }
      if (lengthCm && !allMeas.some((m) => (m.measurement_type === 'standing_height' || m.measurement_type === 'recumbent_length') && (m.local_date === birthDateStr || m.id?.includes('birth_')))) {
        allMeas.push({
          id: `birth_l_${targetChildId}`,
          child_id: targetChildId,
          care_space_id: cData?.care_space_id || careSpaceId,
          measurement_type: 'standing_height',
          original_value: Number(lengthCm),
          normalized_value: Number(lengthCm),
          occurred_at: birthIso,
          local_date: birthDateStr,
          provenance_type: 'guardian',
          notes: 'Talla al nacer',
        });
      }
      if (headCm && !allMeas.some((m) => m.measurement_type === 'head_circumference' && (m.local_date === birthDateStr || m.id?.includes('birth_')))) {
        allMeas.push({
          id: `birth_hc_${targetChildId}`,
          child_id: targetChildId,
          care_space_id: cData?.care_space_id || careSpaceId,
          measurement_type: 'head_circumference',
          original_value: Number(headCm),
          normalized_value: Number(headCm),
          occurred_at: birthIso,
          local_date: birthDateStr,
          provenance_type: 'guardian',
          notes: 'Perímetro cefálico al nacer',
        });
      }
      setMeasurements(allMeas);

      // 3. Vacunas administradas de este niño
      const { data: vaxData } = await supabase
        .from('vaccine_administrations')
        .select('*')
        .eq('child_id', targetChildId)
        .order('administered_on', { ascending: false });

      const allVax = [...(vaxData || [])];
      if (cachedVax && Array.isArray(cachedVax)) {
        cachedVax.forEach((cv: any) => {
          if (
            !allVax.some(
              (v) =>
                (v.id && cv.id && v.id === cv.id) ||
                (v.dose_label === cv.dose_label &&
                  (v.administered_on === cv.administered_on || v.administered_on === cv.administeredOn))
            )
          ) {
            allVax.push(cv);
          }
        });
      }
      setVaccines(allVax);

      // 4. Todas las observaciones y controles de desarrollo para este niño
      const { data: obsData } = await supabase
        .from('development_observations')
        .select('*')
        .eq('child_id', targetChildId)
        .order('observed_on', { ascending: false });

      if (obsData && obsData.length > 0) {
        setObservations(obsData);

        obsData.forEach((o) => {
          if ((o.domain === 'allergies' || o.domain === 'allergy') && o.observation) {
            rawAllergies.push(o.observation);
          }
          if ((o.domain === 'history' || o.domain === 'background' || o.domain === 'milestone') && o.observation) {
            const obsLower = o.observation.toLowerCase();
            if (!obsLower.includes('sangre') && !obsLower.includes('blood')) {
              rawEventsNotes.push(o.observation);
            }
          }
        });

        // Mapear controles pediátricos reales.
        // EXCLUIR todo registro que no sea un control clínico:
        //   - domain distintos a 'general'
        //   - Tipo de sangre, alergias, antecedentes (legacy y nuevos)
        //   - Registros de nacimiento de la versión anterior
        const EXCLUDED_DOMAINS = new Set([
          'milestone', 'allergies', 'history', 'allergy',
          'background', 'blood_type', 'nutrition', 'immunization',
        ]);
        const EXCLUDED_TITLE_PATTERNS = [
          'tipo de sangre', 'blood type',
          'alergias', 'alergia', 'antecedentes', 'antecedente',
          'nacimiento', 'nació', 'bienvenid', 'llegó al mundo',
          'histor', 'history',
        ];

        const checkupObs = obsData.filter((o) => {
          if (EXCLUDED_DOMAINS.has(o.domain) || o.title?.startsWith('Hito:')) return false;
          const titleLower = (o.title || '').toLowerCase();
          if (EXCLUDED_TITLE_PATTERNS.some((p) => titleLower.includes(p))) return false;
          // Solo pasan: domain='general' (controles clínicos) o título que incluye 'control'
          return o.domain === 'general' || titleLower.includes('control');
        });

        const mapped: CheckupRecord[] = checkupObs.map((obs) => {
          const d = new Date(obs.observed_on || obs.created_at);
          const day = d.getDate();
          const monthShort = d.toLocaleString('es-ES', { month: 'short' });

          const matchingMeas = allMeas.filter(
            (m) =>
              m.local_date === obs.observed_on ||
              m.occurred_at?.slice(0, 10) === obs.observed_on ||
              m.created_at?.slice(0, 10) === obs.observed_on
          );
          const weightRow = matchingMeas.find((m) => m.measurement_type === 'weight');
          const heightRow = matchingMeas.find(
            (m) => m.measurement_type === 'standing_height' || m.measurement_type === 'recumbent_length'
          );
          const headRow = matchingMeas.find((m) => m.measurement_type === 'head_circumference');

          let docName: string | undefined;
          let notesText = obs.observation;
          if (obs.observation && obs.observation.includes('·')) {
            const parts = obs.observation.split('·');
            docName = parts[0].trim();
            notesText = parts.slice(1).join('·').trim();
          }

          return {
            id: obs.id,
            type: obs.title || 'Control pediátrico',
            doctorName: docName,
            date: `${day} ${monthShort}`,
            dateRaw: obs.observed_on || obs.created_at,
            hasGrowthFeed: matchingMeas.length > 0,
            weightKg: weightRow ? Number(weightRow.normalized_value) : undefined,
            heightCm: heightRow ? Number(heightRow.normalized_value) : undefined,
            headCm: headRow ? Number(headRow.normalized_value) : undefined,
            notes: notesText,
          };
        });

        setCheckups(mapped);
        void StorageService.setItem(`checkups_${targetChildId}`, mapped);
      } else {
        setObservations([]);
        setCheckups([]);
        void StorageService.setItem(`checkups_${targetChildId}`, []);
      }

      // Filtrar y limpiar listas de alergias y acontecimientos
      const cleanAllergies = Array.from(new Set(rawAllergies))
        .map((a) => (typeof a === 'string' ? a.trim() : ''))
        .filter((a) => a.length > 0 && a !== 'none' && !a.toLowerCase().includes('ningun'));

      const cleanEventsNotes = Array.from(new Set(rawEventsNotes))
        .map((e) => (typeof e === 'string' ? e.trim() : ''))
        .filter((e) => e.length > 0 && !e.toLowerCase().includes('ningun'));

      setBirthData({
        date: cData?.date_of_birth || localMeta?.birthDate || onboardingDraft?.birthDate || childBirthDate,
        weightGrams,
        lengthCm,
        headCm,
        bloodType,
        gestationalWeeks: cData?.gestational_age_weeks || onboardingDraft?.gestationalAgeWeeks,
        allergies: cleanAllergies,
        eventsNotes: cleanEventsNotes,
      });
    } catch (err) {
      console.warn('Fallo cargando datos de controles desde Supabase:', err);
    } finally {
      setIsLoading(false);
    }
  }, [childBirthDate, careSpaceId]);

  useEffect(() => {
    if (childId) {
      void loadAllData(childId);
    } else {
      setCheckups([]);
      setMeasurements([]);
      setVaccines([]);
      setObservations([]);
      setBirthData(null);
    }
  }, [childId, loadAllData]);

  useFocusEffect(
    useCallback(() => {
      if (childId) {
        void loadAllData(childId);
        let current = true;
        setIsReminderActive(false);
        void isCheckupReminderActive(childId).then(active => { if (current) setIsReminderActive(active); });
        return () => { current = false; };
      }
    }, [childId, loadAllData])
  );

  // Programar recordatorio push para el próximo control
  const handleScheduleReminder = useCallback(
    async (upcoming: { title: string; targetDate: Date }) => {
      if (!childId) {
        AppAlert.alert('Error', 'No hay un menor seleccionado.');
        return false;
      }

      const res = await scheduleCheckupReminder({
        childId,
        childName,
        checkupTitle: upcoming.title,
        targetDate: upcoming.targetDate,
        daysBefore: 1,
      });

      if (getActiveChild()?.childId !== childId) return false;
      if (res.success && res.scheduledDate) {
        AppAlert.alert('Recordatorio programado', `El teléfono confirmó el aviso para ${res.scheduledDate.toLocaleString('es-CO')}.`);
        setIsReminderActive(true);
        return true;
      }
      AppAlert.alert('No se pudo programar el aviso', res.error || 'Revisa los permisos del teléfono.');
      return false;
    },
    [childId, childName]
  );

  // Guardar control en Supabase
  const handleSaveCheckup = useCallback(
    async (data: {
      type: string;
      doctorName?: string;
      date: string;
      weight?: number;
      height?: number;
      headCircumference?: number;
      notes?: string;
      nextAppointmentDate?: string;
    }) => {
      if (!childId) {
        throw new Error('No hay un niño activo seleccionado.');
      }

      if (!careSpaceId) throw new Error('Selecciona un niño con acceso vigente.');
      await writer.save({ childId, careSpaceId }, data);

      // Both commands are confirmed. Refreshing must not issue another Save.
      await loadAllData(childId);
      if (data.weight !== undefined || data.height !== undefined || data.headCircumference !== undefined) {
        void growthStore.loadFromSupabase(true).catch(() => undefined);
      }
    },
    [childId, careSpaceId, writer, loadAllData]
  );

  // 3. Construir línea de tiempo 100% dinámica con TODOS los acontecimientos y datos registrados
  const timelineEvents = useMemo<TimelineEvent[]>(() => {
    const events: TimelineEvent[] = [];

    // 1. Nacimiento y datos somatométricos iniciales
    if (childBirthDate) {
      const bDate = new Date(childBirthDate);
      const day = isNaN(bDate.getTime()) ? '' : bDate.getDate();
      const monthShort = isNaN(bDate.getTime()) ? '' : bDate.toLocaleString('es-ES', { month: 'short' });
      const year = isNaN(bDate.getTime()) ? '' : bDate.getFullYear();

      const parts: string[] = [];
      if (birthData?.weightGrams) {
        parts.push(`Peso: ${(birthData.weightGrams / 1000).toFixed(2)} kg`);
      }
      if (birthData?.lengthCm) {
        parts.push(`Talla: ${birthData.lengthCm} cm`);
      }
      if (birthData?.headCm) {
        parts.push(`Cefálico: ${birthData.headCm} cm`);
      }
      if (birthData?.gestationalWeeks) {
        parts.push(`${birthData.gestationalWeeks} sem`);
      }
      if (birthData?.bloodType) {
        parts.push(`Grupo ${birthData.bloodType}`);
      }

      // 1. Evento de Nacimiento oficial
      events.push({
        id: 'birth-event',
        dateLabel: day ? `${day} ${monthShort}` : 'Nacimiento',
        yearLabel: year ? `${year}` : '',
        rawDate: childBirthDate,
        type: 'birth',
        title: `Nacimiento de ${childName}`,
        subtitle: `${childName} nació el ${childBirthDate}`,
        nodeBg: 'rgba(245, 158, 11, 0.12)',
        nodeColor: '#D97706',
        badge: 'Nacimiento',
        notes: `${childName} nació el ${childBirthDate}`,
      });

      // 2. "Primer control" fijo — datos completos del onboarding
      if (birthData?.weightGrams || birthData?.lengthCm || birthData?.headCm || birthData?.bloodType) {
        const controlParts: string[] = [];
        if (birthData?.weightGrams) controlParts.push(`Peso: ${(birthData.weightGrams / 1000).toFixed(2)} kg`);
        if (birthData?.lengthCm) controlParts.push(`Talla: ${birthData.lengthCm} cm`);
        if (birthData?.headCm) controlParts.push(`Cefálico: ${birthData.headCm} cm`);
        if (birthData?.bloodType) controlParts.push(`Tipo de sangre: ${birthData.bloodType}`);

        // Observaciones y detalles: lista de alergías y acontecimientos si se agregaron en el onboarding, sino "Sin observaciones"
        const obsLines: string[] = [];
        if (birthData?.allergies && birthData.allergies.length > 0) {
          const validAllergies = birthData.allergies.filter(
            (a: string) => a && a !== 'none' && !a.toLowerCase().includes('ningun')
          );
          if (validAllergies.length > 0) {
            obsLines.push(`Alergias: ${validAllergies.join(', ')}`);
          }
        }
        if (birthData?.eventsNotes && birthData.eventsNotes.length > 0) {
          const validEvents = birthData.eventsNotes.filter(
            (e: string) => e && !e.toLowerCase().includes('ningun')
          );
          if (validEvents.length > 0) {
            obsLines.push(`Acontecimientos: ${validEvents.join(', ')}`);
          }
        }
        if (birthData?.gestationalWeeks) {
          obsLines.push(`Edad gestacional: ${birthData.gestationalWeeks} semanas`);
        }

        const notesContent = obsLines.length > 0 ? obsLines.join('\n') : 'Sin observaciones';

        events.push({
          id: 'first-checkup-birth',
          dateLabel: day ? `${day} ${monthShort}` : 'Nacimiento',
          yearLabel: year ? `${year}` : '',
          rawDate: childBirthDate,
          type: 'checkup',
          title: 'Primer control',
          subtitle: controlParts.length > 0 ? controlParts.join(' • ') : 'Datos del nacimiento',
          nodeBg: 'rgba(56, 189, 248, 0.12)',
          nodeColor: '#0284C7',
          badge: 'Control',
          weightKg: birthData?.weightGrams ? Number((birthData.weightGrams / 1000).toFixed(2)) : undefined,
          heightCm: birthData?.lengthCm ? Number(birthData.lengthCm) : undefined,
          headCm: birthData?.headCm ? Number(birthData.headCm) : undefined,
          extraDetails: birthData?.bloodType ? `Tipo de sangre: ${birthData.bloodType}` : undefined,
          notes: notesContent,
        });
      }

      // 3. Medidas al nacer (Crecimiento inicial)
      if (birthData?.weightGrams || birthData?.lengthCm || birthData?.headCm) {
        const gParts: string[] = [];
        if (birthData?.weightGrams) gParts.push(`Peso: ${(birthData.weightGrams / 1000).toFixed(2)} kg`);
        if (birthData?.lengthCm) gParts.push(`Talla: ${birthData.lengthCm} cm`);
        if (birthData?.headCm) gParts.push(`Cefálico: ${birthData.headCm} cm`);

        events.push({
          id: `birth-growth-${childBirthDate}`,
          dateLabel: day ? `${day} ${monthShort}` : 'Nacimiento',
          yearLabel: year ? `${year}` : '',
          rawDate: childBirthDate,
          type: 'growth',
          title: 'Medidas al nacer',
          subtitle: gParts.join(' • '),
          nodeBg: 'rgba(14, 165, 233, 0.12)',
          nodeColor: '#0EA5E9',
          badge: 'Crecimiento',
          weightKg: birthData?.weightGrams ? Number((birthData.weightGrams / 1000).toFixed(2)) : undefined,
          heightCm: birthData?.lengthCm ? Number(birthData.lengthCm) : undefined,
          headCm: birthData?.headCm ? Number(birthData.headCm) : undefined,
          notes: 'Registro somatométrico inicial del nacimiento',
        });
      }
    }

    // 2. Controles pediátricos registrados
    checkups.forEach((chk) => {
      const d = new Date(chk.dateRaw);
      const parts: string[] = [];
      if (chk.doctorName) parts.push(chk.doctorName);
      if (chk.weightKg) parts.push(`Peso: ${chk.weightKg} kg`);
      if (chk.heightCm) parts.push(`Talla: ${chk.heightCm} cm`);
      if (chk.headCm) parts.push(`Cefálico: ${chk.headCm} cm`);

      events.push({
        id: `chk-${chk.id}`,
        dateLabel: chk.date,
        yearLabel: `${d.getFullYear()}`,
        rawDate: chk.dateRaw,
        type: 'checkup',
        title: chk.type,
        subtitle: parts.length > 0 ? parts.join(' • ') : 'Control pediátrico realizado',
        nodeBg: 'rgba(56, 189, 248, 0.12)',
        nodeColor: '#0284C7',
        badge: 'Control',
        doctorName: chk.doctorName,
        weightKg: chk.weightKg,
        heightCm: chk.heightCm,
        headCm: chk.headCm,
        notes: chk.notes,
      });
    });

    // 3. Mediciones somatométricas independientes
    const measByDate: Record<string, any[]> = {};
    measurements.forEach((m) => {
      const dStr = m.local_date || m.occurred_at?.slice(0, 10) || m.created_at?.slice(0, 10);
      if (dStr) {
        if (!measByDate[dStr]) measByDate[dStr] = [];
        measByDate[dStr].push(m);
      }
    });

    Object.entries(measByDate).forEach(([dStr, mList]) => {
      const hasCheckupOnDate = checkups.some((chk) => chk.dateRaw === dStr);
      // Saltar la fecha de nacimiento: ya existe el evento birth-growth para ese día
      const isBirthDate = dStr === childBirthDate;
      if (!hasCheckupOnDate && !isBirthDate) {
        const d = new Date(dStr);
        const day = d.getDate();
        const monthShort = d.toLocaleString('es-ES', { month: 'short' });

        const wRow = mList.find((m) => m.measurement_type === 'weight');
        const hRow = mList.find(
          (m) => m.measurement_type === 'standing_height' || m.measurement_type === 'recumbent_length'
        );
        const hcRow = mList.find((m) => m.measurement_type === 'head_circumference');

        const parts: string[] = [];
        if (wRow) parts.push(`Peso: ${wRow.normalized_value} kg`);
        if (hRow) parts.push(`Talla: ${hRow.normalized_value} cm`);
        if (hcRow) parts.push(`Cefálico: ${hcRow.normalized_value} cm`);

        events.push({
          id: `meas-${dStr}`,
          dateLabel: `${day} ${monthShort}`,
          yearLabel: `${d.getFullYear()}`,
          rawDate: dStr,
          type: 'growth',
          title: 'Registro de crecimiento',
          subtitle: parts.length > 0 ? parts.join(' • ') : 'Medición antropométrica',
          nodeBg: 'rgba(14, 165, 233, 0.12)',
          nodeColor: '#0EA5E9',
          badge: 'Crecimiento',
          weightKg: wRow ? Number(wRow.normalized_value) : undefined,
          heightCm: hRow ? Number(hRow.normalized_value) : undefined,
          headCm: hcRow ? Number(hcRow.normalized_value) : undefined,
        });
      }
    });

    // 4. Vacunas administradas
    vaccines.forEach((vax) => {
      const rawDate = vax.administered_on || vax.created_at;
      const d = new Date(rawDate);
      const day = d.getDate();
      const monthShort = d.toLocaleString('es-ES', { month: 'short' });

      events.push({
        id: `vax-${vax.id}`,
        dateLabel: `${day} ${monthShort}`,
        yearLabel: `${d.getFullYear()}`,
        rawDate,
        type: 'vaccine',
        title: vax.dose_label || 'Vacuna aplicada',
        subtitle: `${vax.provider_name ? `${vax.provider_name} • ` : ''}Dosis administrada`,
        nodeBg: 'rgba(16, 185, 129, 0.12)',
        nodeColor: '#10B981',
        badge: 'Vacuna',
        notes: vax.notes || undefined,
        extraDetails: vax.lot_number ? `Lote: ${vax.lot_number}` : undefined,
      });
    });

    // 5. Hitos y acontecimientos del desarrollo (observaciones y marcados en Su desarrollo)
    const DOMAIN_LABELS: Record<string, string> = {
      movement: 'Movimiento',
      communication: 'Comunicación',
      interaction: 'Interacción y Emociones',
      exploration: 'Exploración y Juego',
      routines: 'Rutinas y Hábitos',
    };

    milestones.forEach((m) => {
      if (m.achieved) {
        const rawDate = m.achievedAt || childBirthDate || new Date().toISOString();
        const d = new Date(rawDate);
        const day = isNaN(d.getTime()) ? '' : d.getDate();
        const monthShort = isNaN(d.getTime()) ? '' : d.toLocaleString('es-ES', { month: 'short' });
        const year = isNaN(d.getTime()) ? '' : d.getFullYear();
        const domainName = DOMAIN_LABELS[m.domain] || 'Desarrollo infantil';

        events.push({
          id: `milestone-${m.id}`,
          dateLabel: day ? `${day} ${monthShort}` : 'Hito',
          yearLabel: year ? `${year}` : '',
          rawDate,
          type: 'milestone',
          title: m.text,
          subtitle: `Hito alcanzado · ${domainName}`,
          nodeBg: 'rgba(168, 85, 247, 0.12)',
          nodeColor: '#A855F7',
          badge: 'Hito',
          notes: `Área: ${domainName}${m.isCustom ? ' · Hito personalizado' : ''}`,
        });
      }
    });

    // Observaciones que no son controles ni hitos marcados: aparecen como eventos de desarrollo
    // Aplicar el mismo filtro de exclusión que en checkupObs
    const OBS_EXCLUDED_DOMAINS = new Set([
      'milestone', 'allergies', 'history', 'allergy',
      'background', 'blood_type', 'nutrition', 'immunization',
    ]);
    const OBS_EXCLUDED_PATTERNS = [
      'tipo de sangre', 'blood type',
      'alergias', 'alergia', 'antecedentes', 'antecedente',
      'nacimiento', 'nació', 'bienvenid', 'llegó al mundo',
      'histor', 'history',
    ];

    observations.forEach((obs) => {
      const titleLower = (obs.title || '').toLowerCase();
      // Excluir registros legacy y no-controles
      if (OBS_EXCLUDED_DOMAINS.has(obs.domain)) return;
      if (OBS_EXCLUDED_PATTERNS.some((p) => titleLower.includes(p))) return;

      const isGeneral = obs.domain === 'general' || titleLower.includes('control');
      if (!isGeneral && !checkups.some((c) => c.id === obs.id)) {
        const d = new Date(obs.observed_on || obs.created_at);
        const day = d.getDate();
        const monthShort = d.toLocaleString('es-ES', { month: 'short' });

        events.push({
          id: `obs-${obs.id}`,
          dateLabel: `${day} ${monthShort}`,
          yearLabel: `${d.getFullYear()}`,
          rawDate: obs.observed_on || obs.created_at,
          type: 'milestone',
          title: obs.title || 'Hito del desarrollo',
          subtitle: obs.observation || 'Acontecimiento registrado',
          nodeBg: 'rgba(168, 85, 247, 0.12)',
          nodeColor: '#A855F7',
          badge: 'Hito',
          notes: obs.observation,
        });
      }
    });

    return events.sort((a, b) => new Date(b.rawDate).getTime() - new Date(a.rawDate).getTime());
  }, [childBirthDate, childName, birthData, checkups, measurements, vaccines, observations, milestones]);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ExactCheckupsScreen
        childName={childName}
        childBirthDate={childBirthDate}
        childAgeMonths={childAgeMonths}
        birthData={birthData}
        checkups={checkups}
        timelineEvents={timelineEvents}
        isLoading={isLoading}
        isReminderActive={isReminderActive}
        onSaveCheckup={handleSaveCheckup}
        onScheduleReminder={handleScheduleReminder}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

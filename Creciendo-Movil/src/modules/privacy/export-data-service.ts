import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { StorageService } from '../../services/storage';
import { supabase } from '../../services/supabase';
import { getSupabaseClient } from '../platform/supabase-client';

export interface ExportResult {
  success: boolean;
  filePath?: string;
  recordCount?: number;
  error?: string;
}

/**
 * Compila y descarga todos los datos y registros almacenados del usuario y sus hijos en un archivo JSON completo
 */
export async function exportAllUserDataAsJson(): Promise<ExportResult> {
  try {
    const client = getSupabaseClient();
    let session = client.getSession();
    if (!session?.accessToken) {
      session = await client.restoreSession();
    }

    let guardianId = session?.guardianId;
    let guardianEmail = session?.email;

    if (!guardianId) {
      const { data: authUser } = await supabase.auth.getUser().catch(() => ({ data: { user: null } }));
      if (authUser?.user) {
        guardianId = authUser.user.id;
        guardianEmail = authUser.user.email;
      }
    }

    // 1. Obtener perfil del tutor
    let guardianProfile: any = null;
    if (guardianId) {
      try {
        const { data } = await supabase
          .from('guardian_profiles')
          .select('*')
          .eq('user_id', guardianId)
          .maybeSingle();
        guardianProfile = data;
      } catch {
        guardianProfile = null;
      }
    }

    // 2. Obtener lista de hijos
    let children: any[] = [];
    if (guardianId) {
      let spaceIds: string[] = [];
      try {
        const { data: spaceMembers } = await supabase
          .from('care_space_members')
          .select('care_space_id')
          .eq('user_id', guardianId);
        spaceIds = (spaceMembers || []).map((m: any) => m.care_space_id);
      } catch {
        spaceIds = [];
      }

      try {
        let query = supabase.from('children').select('*').eq('status', 'active');
        if (spaceIds.length > 0) {
          query = query.or(`created_by.eq.${guardianId},care_space_id.in.(${spaceIds.map((id: string) => `"${id}"`).join(',')})`);
        } else {
          query = query.eq('created_by', guardianId);
        }
        const { data: dbChildren } = await query;
        children = dbChildren || [];
      } catch {
        children = [];
      }
    }

    // 3. Recopilar datos detallados de cada menor
    const detailedChildren = [];
    let totalRecords = children.length;

    for (const child of children) {
      const childId = child.id;

      // Metadatos locales del menor
      let localProfile: any = {};
      try {
        localProfile = (await StorageService.getItem<any>(`child_profile_${childId}`)) || {};
      } catch {
        localProfile = {};
      }

      // Mediciones de crecimiento
      let dbGrowth: any[] = [];
      try {
        const { data } = await supabase
          .from('anthropometric_measurements')
          .select('*')
          .eq('child_id', childId)
          .order('measured_at', { ascending: false });
        dbGrowth = data || [];
      } catch {
        dbGrowth = [];
      }
      let localGrowth: any[] = [];
      try {
        localGrowth = (await StorageService.getItem<any[]>(`growth_cache_${childId}`)) || [];
      } catch {
        localGrowth = [];
      }
      const allGrowth = [...(dbGrowth || []), ...localGrowth];
      totalRecords += allGrowth.length;

      // Vacunas
      let dbVax: any[] = [];
      try {
        const { data } = await supabase
          .from('vaccine_administrations')
          .select('*')
          .eq('child_id', childId)
          .order('administered_at', { ascending: false });
        dbVax = data || [];
      } catch {
        dbVax = [];
      }
      let localVax: any[] = [];
      try {
        localVax = (await StorageService.getItem<any[]>(`vax_cache_${childId}`)) || [];
      } catch {
        localVax = [];
      }
      const allVax = [...(dbVax || []), ...localVax];
      totalRecords += allVax.length;

      // Controles y Observaciones de desarrollo
      let dbObs: any[] = [];
      try {
        const { data } = await supabase
          .from('development_observations')
          .select('*')
          .eq('child_id', childId)
          .order('observed_on', { ascending: false });
        dbObs = data || [];
      } catch {
        dbObs = [];
      }
      let localCheckups: any[] = [];
      try {
        localCheckups = (await StorageService.getItem<any[]>(`checkups_${childId}`)) || [];
      } catch {
        localCheckups = [];
      }
      const allObs = [...(dbObs || []), ...localCheckups];
      totalRecords += allObs.length;

      // Preferencias de recordatorios
      let reminderPrefs = null;
      try {
        reminderPrefs = await StorageService.getItem<any>(`reminder_prefs_${childId}`);
      } catch {
        reminderPrefs = null;
      }

      detailedChildren.push({
        childId: child.id,
        identity: {
          givenNames: child.given_names,
          familyNames: child.family_names,
          dateOfBirth: child.date_of_birth,
          sexForGrowth: child.sex_for_growth,
          bloodType: localProfile.bloodType || 'No registrado',
          allergies: localProfile.allergies || 'Ninguna registrada',
          medicalHistory: localProfile.history || 'Ninguno registrado',
          birthWeightGrams: child.birth_weight_grams || (localProfile.birthWeightKg ? localProfile.birthWeightKg * 1000 : null),
          birthHeightCm: localProfile.birthHeightCm || null,
          birthHeadCircumferenceCm: localProfile.birthHeadCm || null,
          avatarUrl: localProfile.avatarUrl || null,
        },
        growthMeasurements: allGrowth,
        vaccineRecords: allVax,
        medicalCheckupsAndObservations: allObs,
        reminderPreferences: reminderPrefs,
      });
    }

    // 4. Estructurar el paquete de datos de respaldo
    const exportDataPayload = {
      meta: {
        application: 'Creciendo Móvil',
        schemaVersion: '1.0.0',
        exportedAt: new Date().toISOString(),
        exportedBy: guardianEmail || guardianId || 'Usuario',
        platform: Platform.OS,
        totalRecords,
      },
      guardianAccount: {
        userId: guardianId,
        email: guardianEmail,
        displayName: guardianProfile?.display_name || 'Tutor',
        country: guardianProfile?.country || 'Colombia',
        createdAt: guardianProfile?.created_at || null,
      },
      children: detailedChildren,
    };

    const jsonString = JSON.stringify(exportDataPayload, null, 2);

    // 5. Manejo en Web
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `creciendo_respaldo_datos_${Date.now()}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      return { success: true, recordCount: totalRecords };
    }

    // 6. Manejo en Móvil (Android / iOS)
    const baseDir = FileSystem.cacheDirectory || FileSystem.documentDirectory;
    if (!baseDir) {
      return { success: false, error: 'No se pudo acceder al sistema de archivos local.' };
    }

    const fileName = `creciendo_respaldo_datos_${Date.now()}.json`;
    const filePath = `${baseDir}${fileName}`;

    await FileSystem.writeAsStringAsync(filePath, jsonString, {
      encoding: FileSystem.EncodingType.UTF8,
    });

    const isAvailable = await Sharing.isAvailableAsync().catch(() => false);
    if (isAvailable) {
      await Sharing.shareAsync(filePath, {
        mimeType: 'application/json',
        dialogTitle: 'Descargar respaldo de datos Creciendo',
        UTI: 'public.json',
      });
    }

    return { success: true, filePath, recordCount: totalRecords };
  } catch (err: any) {
    console.warn('[exportAllUserDataAsJson] Error:', err);
    return { success: false, error: err?.message || 'Error compilando datos para exportación.' };
  }
}

import { AppAlert } from '@/ui/app-dialog-store';
import React, { useEffect, useState, useCallback } from 'react';
import { View, StyleSheet, ActivityIndicator, Text, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import {
  ExactProfileScreen,
  ChildProfileData,
  UserAccountData,
} from '../../../screens/profile/ExactProfileScreen';
import { supabase } from '../../../services/supabase';
import { StorageService } from '../../../services/storage';
import { AIConsentService } from '../../../services/ai-consent-service';
import {
  signOutFromSupabase,
  getSupabaseClient,
  deleteChildFromSupabase,
  deleteUserAccountAndAllData,
  updateChildProfileInSupabase,
  uploadChildAvatarToSupabase,
} from '../../../modules/platform/supabase-client';
import { exportAllUserDataAsJson } from '../../../modules/privacy/export-data-service';
import { useCreciendoTheme } from '../../../ui/semantic-theme';
import { useActiveChild } from '../../../context/ActiveChildContext';
import { resetOnboardingDraft } from '../../../modules/onboarding/onboarding-draft-store';
import { childBirthMeasurements } from '../../../modules/onboarding/birth-measurements';

// Caché en memoria para evitar parpadeos y consultas redundantes al navegar entre pestañas
let cachedUserAccount: UserAccountData | undefined = undefined;
let cachedChildrenList: ChildProfileData[] = [];
let cachedGuardianId: string | undefined;
let lastProfileFetchTime = 0;
const PROFILE_CACHE_TTL = 60_000;

export default function ProfileTabRoute(): React.JSX.Element {
  const router = useRouter();
  const theme = useCreciendoTheme();
  const { activeChild, setActiveChild, refreshChildren } = useActiveChild();

  const guardianId = getSupabaseClient().getSession()?.guardianId;
  const [userAccount, setUserAccount] = useState<UserAccountData | undefined>(cachedGuardianId === guardianId ? cachedUserAccount : undefined);
  const [childrenList, setChildrenList] = useState<ChildProfileData[]>(cachedGuardianId === guardianId ? cachedChildrenList : []);
  const isFetchingRef = React.useRef(false);
  const requestVersionRef = React.useRef(0);
  const [profileOwner, setProfileOwner] = useState(cachedGuardianId);
  const [profileLoadError, setProfileLoadError] = useState(false);

  // 1. Cargar datos reales del usuario logueado y sus hijos asociados en Supabase
  const loadProfileData = useCallback(async (force = false) => {
    // Si ya hay una consulta en curso o el caché está vigente y no se fuerza recarga, salir
    const now = Date.now();
    if (isFetchingRef.current) return;
    if (!force && cachedGuardianId === guardianId && cachedUserAccount && cachedChildrenList.length > 0 && now - lastProfileFetchTime < PROFILE_CACHE_TTL) {
      return;
    }

    isFetchingRef.current = true;
    const requestVersion = ++requestVersionRef.current;
    setProfileLoadError(false);
    try {
      // 1a. Obtener el usuario autenticado del login
      let activeUserId: string | null = null;
      let activeUserEmail: string | null = null;

      const client = getSupabaseClient();
      const currentSession = client.getSession();
      if (currentSession?.guardianId) {
        activeUserId = currentSession.guardianId;
        activeUserEmail = currentSession.email || null;
      }

      if (!activeUserId) {
        const { data: authData } = await supabase.auth.getUser().catch(() => ({ data: { user: null } }));
        if (authData?.user) {
          activeUserId = authData.user.id;
          activeUserEmail = authData.user.email || null;
        }
      }

      if (activeUserId) {
        // Consultar su perfil en guardian_profiles si existe
        const { data: guardian, error: guardianError } = await supabase
          .from('guardian_profiles')
          .select('display_name')
          .eq('user_id', activeUserId)
          .maybeSingle();
        if (guardianError) throw Error('Profile read failed');

        const displayName =
          guardian?.display_name ||
          (activeUserEmail ? activeUserEmail.split('@')[0] : 'Tutor');

        const newUserAccount: UserAccountData = {
          name: displayName,
          email: activeUserEmail || '',
          country: 'Colombia',
          remindersCount: 0,
        };

        // 1b. Obtener los espacios familiares donde este tutor es miembro
        const { data: memberSpaces, error: membershipError } = await supabase
          .from('care_space_members')
          .select('care_space_id')
          .eq('user_id', activeUserId);
        if (membershipError || !Array.isArray(memberSpaces)) throw Error('Membership read failed');

        const userCareSpaceIds = memberSpaces ? memberSpaces.map((m) => m.care_space_id) : [];

        // 1c. Consultar los hijos del tutor (activos, creados por él o de sus espacios familiares)
        let query = supabase.from('children').select('*').eq('status', 'active');

        if (userCareSpaceIds.length > 0) {
          query = query.or(
            `created_by.eq.${activeUserId},care_space_id.in.(${userCareSpaceIds.map((id) => `"${id}"`).join(',')})`
          );
        } else {
          query = query.eq('created_by', activeUserId);
        }

        const { data: dbChildren, error: childrenError } = await query.order('created_at', { ascending: false });
        if (childrenError || !Array.isArray(dbChildren)) throw Error('Children read failed');

        if (dbChildren && dbChildren.length > 0) {
          const colors = ['#38BDF8', '#F59E0B', '#10B981', '#A855F7', '#EC4899'];
          const mapped: ChildProfileData[] = await Promise.all(
            dbChildren.map(async (c, idx) => {
              const name = c.given_names || 'Hijo';
              const birthDate = c.date_of_birth || '2026-01-01';
              const b = new Date(birthDate);
              const nowDate = new Date();
              const diffMs = nowDate.getTime() - b.getTime();
              const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
              const months = Math.floor(diffDays / 30.4375);
              const daysRem = Math.floor(diffDays % 30.4375);

              let ageFormatted = `${months} meses`;
              if (months >= 12) {
                const yrs = Math.floor(months / 12);
                const mRem = months % 12;
                ageFormatted = `${yrs} ${yrs === 1 ? 'año' : 'años'}${mRem > 0 ? ` y ${mRem} m` : ''}`;
              } else if (daysRem > 0) {
                ageFormatted = `${months} meses y ${daysRem} días`;
              }

              // Cargar metadata local y observaciones
              const localMeta = await StorageService.getItem<any>(`child_profile_${c.id}`).catch(() => null);


              const { birthWeightKg, birthHeightCm, birthHeadCm } = childBirthMeasurements(c, localMeta);

              // Cargar observaciones de alergias y antecedentes
              const { data: obs } = await supabase
                .from('development_observations')
                .select('*')
                .eq('child_id', c.id)
                .order('created_at', { ascending: false });

              const allergyObs = obs?.find((o) => o.title === 'Alergias' || o.domain === 'allergies');
              const allergiesText = allergyObs?.observation || localMeta?.allergies || 'Ninguna registrada';

              const historyObs = obs?.find((o) => o.title === 'Antecedentes' || o.domain === 'history');
              const historyText = historyObs?.observation || localMeta?.history || 'Ninguno registrado';

              const bloodObs = obs?.find((o) => o.title === 'Tipo de sangre');
              const bloodType = bloodObs?.observation || localMeta?.bloodType || 'Desconocido';

              return {
                id: c.id,
                careSpaceId: c.care_space_id,
                name,
                birthDate,
                gender: c.sex_for_growth === 'female' ? 'female' : 'male',
                bloodType,
                avatarLetter: name[0].toUpperCase(),
                ageFormatted,
                birthWeightKg,
                birthHeightCm,
                birthHeadCm,
                allergies: allergiesText,
                history: historyText,
                themeColor: colors[idx % colors.length],

              };
            })
          );

          if (requestVersionRef.current !== requestVersion || getSupabaseClient().getSession()?.guardianId !== activeUserId) return;
          cachedGuardianId = activeUserId;
          // Guardar en caché
          cachedUserAccount = newUserAccount;
          cachedChildrenList = mapped;
          lastProfileFetchTime = Date.now();

          setProfileOwner(activeUserId);
          setUserAccount(newUserAccount);
          setChildrenList(mapped);


        } else {
          if (requestVersionRef.current !== requestVersion || getSupabaseClient().getSession()?.guardianId !== activeUserId) return;
          cachedGuardianId = activeUserId;
          cachedUserAccount = newUserAccount;
          cachedChildrenList = [];
          lastProfileFetchTime = Date.now();

          setProfileOwner(activeUserId);
          setUserAccount(newUserAccount);
          setChildrenList([]);


        }
      } else {
        throw Error('No authenticated profile');
      }
    } catch {
      if (requestVersionRef.current === requestVersion && getSupabaseClient().getSession()?.guardianId === guardianId) setProfileLoadError(true);
    } finally {
      if (requestVersionRef.current === requestVersion) isFetchingRef.current = false;
    }
  }, [guardianId]);

  useEffect(() => {
    void loadProfileData();
    const unsubscribe = getSupabaseClient().onAuthStateChange((_event, session) => {
      if (session?.guardianId !== guardianId) {
        requestVersionRef.current++;
        isFetchingRef.current = false;
        setProfileOwner(undefined);
        setProfileLoadError(false);
        cachedGuardianId = undefined;
        cachedUserAccount = undefined;
        cachedChildrenList = [];
        lastProfileFetchTime = 0;
        setUserAccount(undefined);
        setChildrenList([]);
      }
    });
    return () => { requestVersionRef.current++; isFetchingRef.current = false; unsubscribe(); };
  }, [loadProfileData]);

  // 2. Guardar cambios en el perfil de un menor
  const handleSaveChildProfile = useCallback(
    async (childId: string, updates: Partial<ChildProfileData> & { newAvatarUri?: string; silent?: boolean }) => {
      try {
        const owner = getSupabaseClient().getSession()?.guardianId;
        if (!owner) throw new Error('Inicia sesión para guardar los cambios.');
        let avatarUrl = updates.avatarUrl;
        if (updates.newAvatarUri) {
          const uploaded = await uploadChildAvatarToSupabase(updates.newAvatarUri, childId);
          if (!uploaded) throw new Error('No se pudo subir la foto. Intenta nuevamente.');
          avatarUrl = uploaded;
        }
        if (getSupabaseClient().getSession()?.guardianId !== owner) throw new Error('La sesión cambió. Abre de nuevo el perfil.');

        const res = await updateChildProfileInSupabase(childId, {
          name: updates.name,
          allergies: updates.allergies,
          history: updates.history,
          bloodType: updates.bloodType,
          avatarUrl,
          birthWeightKg: updates.birthWeightKg,
          birthHeightCm: updates.birthHeightCm,
          birthHeadCm: updates.birthHeadCm,
        });

        if (res.success) {
          if (!updates.silent) {
            AppAlert.alert('Perfil actualizado', 'Los datos del menor han sido guardados con éxito.');
          }
          await loadProfileData(true);
          await refreshChildren();
        } else {
          throw new Error(res.error || 'No se pudieron guardar los cambios.');
        }
      } catch (err: any) {
        throw new Error(err?.message || 'Error guardando datos.');
      }
    },
    [loadProfileData, refreshChildren]
  );

  // 3. Eliminar hijo de forma completamente funcional en Supabase
  const handleDeleteChild = useCallback(
    async (childId: string) => {
      try {
        const confirmed = await deleteChildFromSupabase(childId);
        if (!confirmed) throw new Error('No se pudo confirmar el retiro del perfil. Reintenta.');

        await loadProfileData(true);
        await refreshChildren();

        const remaining = childrenList.filter((c) => c.id !== childId);
        if (remaining.length > 0) {
          if (activeChild?.id === childId) {
            setActiveChild({
              id: remaining[0].id,
              careSpaceId: remaining[0].careSpaceId,
              firstName: remaining[0].name,
              lastName: '',
              birthDate: remaining[0].birthDate,
              sex: remaining[0].gender,
            } as any);
          }
          AppAlert.alert('Acceso retirado', 'El perfil se retiró de tu cuenta. Si no tiene otro tutor, sus datos se eliminarán por etapas.');
        } else {
          setActiveChild(null);
          await StorageService.removeItem('active_child').catch(() => { });
          await StorageService.removeItem('active_child_id').catch(() => { });
          await StorageService.removeItem('onboarding_draft').catch(() => { });
          router.replace('/(onboarding)/child-identity' as any);
        }
      } catch (err: any) {
        throw new Error(err?.message || 'Error retirando el perfil.');
      }
    },
    [loadProfileData, activeChild, childrenList, router, setActiveChild, refreshChildren]
  );

  // 4. Exportar todos los datos en archivo JSON completo
  const handleExportData = useCallback(async () => {
    try {
      const result = await exportAllUserDataAsJson();
      if (result.success) {
        AppAlert.alert('Descarga completada', `Se han exportado ${result.recordCount || 0} registros en formato JSON.`);
      } else {
        AppAlert.alert('Error', result.error || 'No se pudo generar el archivo de respaldo.');
      }
    } catch (err: any) {
      AppAlert.alert('Error', err?.message || 'Error durante la exportación.');
    }
  }, []);

  // 5. Cerrar sesión
  const handleSignOut = useCallback(async () => {
    try {
      cachedUserAccount = undefined;
      cachedChildrenList = [];
      lastProfileFetchTime = 0;
      void StorageService.removeItem('profile_user_cache');
      void StorageService.removeItem('profile_children_cache');

      await signOutFromSupabase();
      router.replace('/(auth)/sign-in');
    } catch (err) {
      console.warn('Error cerrando sesión:', err);
      router.replace('/(auth)/sign-in');
    }
  }, [router]);

  if (!guardianId || profileOwner !== guardianId || !userAccount) {
    return <View style={[styles.container, { backgroundColor: theme.background, padding: 24, justifyContent: 'center', alignItems: 'center', gap: 16 }]}>
      {!guardianId ? <Text accessibilityRole="alert" style={{ color: theme.textPrimary }}>Inicia sesión para consultar el perfil.</Text> : profileLoadError ? <>
        <Text accessibilityRole="alert" style={{ color: theme.textPrimary }}>No se pudo cargar el perfil.</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Reintentar carga del perfil" style={{ padding: 14 }} onPress={() => { void loadProfileData(true); }}>
          <Text style={{ color: theme.actionPrimary }}>Reintentar</Text>
        </Pressable>
      </> : <>
        <ActivityIndicator color={theme.actionPrimary} />
        <Text style={{ color: theme.textPrimary }}>Cargando perfil…</Text>
      </>}
    </View>;
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <ExactProfileScreen
        activeChildId={activeChild?.id}
        userAccount={userAccount}
        childrenList={childrenList}
        onAddChild={() => router.push('/(app)/children/new')}
        onSaveChildProfile={handleSaveChildProfile}
        onDeleteChild={handleDeleteChild}
        onSignOut={handleSignOut}
        onExportData={handleExportData}
        onDeleteAccount={async () => {
          const result = await deleteUserAccountAndAllData();
          if (!result.success) throw new Error(result.error || 'No se pudo confirmar la solicitud de eliminación.');
            if (getSupabaseClient().getSession()) return;
          cachedUserAccount = undefined;
          cachedChildrenList = [];
          lastProfileFetchTime = 0;
          void StorageService.removeItem('profile_user_cache');
          void StorageService.removeItem('profile_children_cache');

          setActiveChild(null);
          AIConsentService.clearCache();
          AppAlert.alert('Eliminación en proceso', 'Tu acceso quedó desactivado. Los chats y los datos exclusivos de tus niños se eliminarán por etapas.');
          resetOnboardingDraft();
          if (router.canGoBack()) router.dismissAll();
          router.replace('/(onboarding)/welcome');
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

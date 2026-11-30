import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { Child } from '../types';
import { StorageService } from '../services/storage';
import { apiClient } from '../services/api-client';
import { supabase } from '../services/supabase';
import { setActiveChild as setPlatformActiveChild, getSupabaseClient } from '../modules/platform/supabase-client';
import { childBirthMeasurements } from '../modules/onboarding/birth-measurements';

interface ActiveChildContextType {
  activeChild: Child | null;
  childrenList: Child[];
  setActiveChild: (child: Child | null) => void;
  isLoading: boolean;
  refreshChildren: (preferredChildId?: string) => Promise<void>;
}

const ActiveChildContext = createContext<ActiveChildContextType>({
  activeChild: null,
  childrenList: [],
  setActiveChild: () => {},
  isLoading: true,
  refreshChildren: async () => {},
});

async function getActiveUserId(): Promise<string | null> {
  const client = getSupabaseClient();
  const session = client.getSession();
  if (session?.guardianId) return session.guardianId;

  try {
    const { data: authData } = await supabase.auth.getUser();
    if (authData?.user?.id) return authData.user.id;
  } catch {}

  return null;
}


async function fetchChildrenFromSupabase(): Promise<Child[]> {
  try {
    const userId = await getActiveUserId();
    if (!userId) {
      return [];
    }

    // 1. Obtener espacios de cuidado del tutor
    const { data: memberSpaces } = await supabase
      .from('care_space_members')
      .select('care_space_id')
      .eq('user_id', userId);

    const spaceIds = memberSpaces && memberSpaces.length > 0
      ? memberSpaces.map((m) => m.care_space_id)
      : [];

    // 2. Consultar únicamente los hijos reales de este usuario
    let query = supabase.from('children').select('*').eq('status', 'active');

    if (spaceIds.length > 0) {
      query = query.or(
        `created_by.eq.${userId},care_space_id.in.(${spaceIds.map((id) => `"${id}"`).join(',')})`
      );
    } else {
      query = query.eq('created_by', userId);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) {
      console.warn('[ActiveChildContext] Error consultando hijos de Supabase:', error.message);
      return [];
    }

    if (Array.isArray(data) && data.length > 0) {
      const colors = ['#38BDF8', '#F59E0B', '#10B981', '#A855F7', '#EC4899', '#3B82F6'];
      return await Promise.all(data.map(async (c: any, index: number) => {
        const rawName = (c.given_names || 'Hijo').trim();
        const parts = rawName.split(' ');
        const firstName = parts[0] || 'Hijo';
        const lastName = c.family_names || parts.slice(1).join(' ') || '';
        const birth = childBirthMeasurements(c);


        return {
          id: c.id,
          careSpaceId: c.care_space_id || 'default-care-space',
          firstName,
          lastName,
          birthDate: c.date_of_birth || '2026-01-01',
          sex: c.sex_for_growth === 'female' ? 'female' : 'male',
          gestationalWeeks: c.gestational_age_weeks || 40,
          birthWeightGrams: Number.isFinite(Number(c.birth_weight_grams)) && Number(c.birth_weight_grams) > 0 ? Number(c.birth_weight_grams) : undefined,
          birthLengthCm: birth.birthHeightCm,
          headCircumferenceCm: birth.birthHeadCm,
          avatarColor: colors[index % colors.length],

        } as Child;
      }));
    }

    return [];
  } catch (err) {
    console.warn('[ActiveChildContext] Error al conectar con Supabase:', err);
    return [];
  }
}

export const ActiveChildProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [childrenList, setChildrenList] = useState<Child[]>([]);
  const [activeChild, setActiveChildState] = useState<Child | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const loadGeneration = useRef(0);

  const loadChildren = useCallback(async (preferredChildId?: string) => {
    const generation = ++loadGeneration.current;
    setIsLoading(true);
    const owner = getSupabaseClient().getSession()?.guardianId;
    const fetched = await fetchChildrenFromSupabase();
    if (generation !== loadGeneration.current || getSupabaseClient().getSession()?.guardianId !== owner) {
      if (preferredChildId) throw new Error('STALE_CHILD_SCOPE');
      return;
    }
    setChildrenList(fetched);

    const savedChildId = await StorageService.getItem<string>('active_child_id');
    if (generation !== loadGeneration.current) {
      if (preferredChildId) throw new Error('STALE_CHILD_SCOPE');
      return;
    }
    let targetChild = fetched.find((c) => c.id === (preferredChildId || savedChildId));
    if (preferredChildId && !targetChild) {
      setIsLoading(false);
      throw new Error('CREATED_CHILD_UNAVAILABLE');
    }

    if (!targetChild && fetched.length > 0) {
      targetChild = fetched[0];
    }

    if (targetChild) {
      setActiveChildState(targetChild);
      await StorageService.setItem('active_child_id', targetChild.id);
      if (generation !== loadGeneration.current) return;
      setPlatformActiveChild({
        childId: targetChild.id,
        name: targetChild.firstName,
        birthDate: targetChild.birthDate,
        careSpaceName: 'Espacio Familiar',
        careSpaceId: targetChild.careSpaceId,
        avatarUrl: targetChild.avatarUrl,
      });
    } else {
      setActiveChildState(null);
      setPlatformActiveChild(null);
      void StorageService.removeItem('active_child');
      void StorageService.removeItem('active_child_id');
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    loadChildren();

    let owner = getSupabaseClient().getSession()?.guardianId;
    const handleAuthChange = (event: string, nextOwner?: string) => {
      if (event === 'SIGNED_OUT' || nextOwner !== owner) {
        owner = nextOwner;
        loadGeneration.current += 1;
        setChildrenList([]);
        setActiveChildState(null);
        setPlatformActiveChild(null);
        if (nextOwner && event !== 'SIGNED_OUT') void loadChildren();
      }
    };
    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      handleAuthChange(event, session?.user.id);
    });

    const unsubscribePlatform = getSupabaseClient().onAuthStateChange((event, session) => {
      handleAuthChange(event, session?.guardianId);
    });

    return () => {
      loadGeneration.current += 1;
      authListener?.subscription?.unsubscribe();
      unsubscribePlatform();
    };
  }, [loadChildren]);

  const setActiveChild = (newChild: Child | null) => {
    loadGeneration.current += 1;
    setIsLoading(false);
    if (!newChild) {
      if (activeChild) {
        apiClient.cancelPendingRequests(activeChild.id);
      }
      setActiveChildState(null);
      StorageService.removeItem('active_child_id').catch(() => {});
      StorageService.removeItem('active_child').catch(() => {});
      setPlatformActiveChild(null);
      return;
    }
    if (activeChild && activeChild.id !== newChild.id) {
      apiClient.cancelPendingRequests(activeChild.id);
    }
    setActiveChildState(newChild);
    StorageService.setItem('active_child_id', newChild.id).catch(() => {});
    setPlatformActiveChild({
      childId: newChild.id,
      name: newChild.firstName,
      birthDate: newChild.birthDate,
      careSpaceName: 'Espacio Familiar',
      careSpaceId: newChild.careSpaceId,
    });
  };

  return (
    <ActiveChildContext.Provider
      value={{
        activeChild,
        childrenList,
        setActiveChild,
        isLoading,
        refreshChildren: loadChildren,
      }}
    >
      {children}
    </ActiveChildContext.Provider>
  );
};

export const useActiveChild = () => useContext(ActiveChildContext);


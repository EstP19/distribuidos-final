import { LocalImmunizationProjection } from '../../../modules/immunization/LocalImmunizationProjection';
import { getPublicConfig } from '../../../modules/platform/public-config';
import React, { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { View, StyleSheet, Text, Pressable, Platform } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { ExactVaccinesScreen } from '../../../screens/immunization/ExactVaccinesScreen';
import {scopedCommandClient} from '../../../modules/platform/scoped-command';
import { useCreciendoTheme } from '../../../ui/semantic-theme';
import { useActiveChild } from '../../../context/ActiveChildContext';

import {guardianVaccineWriter,type GuardianVaccineInput} from '../../../modules/immunization/administration-writer';
import {getSupabaseClient,getActiveChild} from '../../../modules/platform/supabase-client';

export default function VaccinesTabRoute(): React.JSX.Element {
  const theme = useCreciendoTheme();
  const { activeChild, childrenList } = useActiveChild();

  const [administrations, setAdministrations] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError,setLoadError]=useState<string|null>(null);
  const [historyScope,setHistoryScope]=useState('');
  const generation=useRef(0),loadController=useRef<AbortController|null>(null);
  useEffect(()=>()=>{generation.current+=1;loadController.current?.abort();},[]);

  // Determinar el niño activo exclusivamente desde el contexto o lista de hijos del usuario
  const currentChild = activeChild || (childrenList.length > 0 ? childrenList[0] : null);
  const childId = currentChild?.id || null;
  const careSpaceId = currentChild?.careSpaceId || '';
  const viewKey=(getSupabaseClient().getSession()?.guardianId??'')+'|'+careSpaceId+'|'+(childId??'');
  const session = getSupabaseClient().getSession();
  const historyStatus = loadError || !session || !childId || !careSpaceId
    ? 'unavailable'
    : historyScope === viewKey ? 'ready' : 'loading';
  const showLocalProjection = Platform.OS === 'web' && session?.email === 'demo-local-web@example.com'
    && (getPublicConfig().supabaseUrl === 'http://127.0.0.1:54321' || process.env.EXPO_PUBLIC_LOCAL_DEMO_TUNNEL === '1');
  const childName = currentChild?.firstName || 'Bebé';
  const childBirthDate = currentChild?.birthDate || '';

  // Calcular la edad real en meses del menor según su fecha de nacimiento
  const childAgeMonths = useMemo(() => {
    if (!childBirthDate) return 0;
    const b = new Date(childBirthDate);
    if (isNaN(b.getTime())) return 0;
    const now = new Date();
    let months = (now.getFullYear() - b.getFullYear()) * 12 + (now.getMonth() - b.getMonth());
    if (now.getDate() < b.getDate()) months -= 1;
    return Math.max(0, months);
  }, [childBirthDate]);

  // Cargar vacunas administradas REALES desde Supabase solo para ESTE niño
  const loadAdministrations = useCallback(async(targetChildId:string,_refresh=false)=>{
    const run=++generation.current;loadController.current?.abort();
    const controller=new AbortController();loadController.current=controller;
    const actor=getSupabaseClient().getSession()?.guardianId,key=(actor??'')+'|'+careSpaceId+'|'+targetChildId;
    if(!targetChildId||!actor){setAdministrations([]);setHistoryScope('');setIsLoading(false);return;}
    setIsLoading(true);setLoadError(null);let timer:ReturnType<typeof setTimeout>|undefined;
    try{
      const session=await getSupabaseClient().restoreSession();
      if(generation.current!==run)return;
      if(!session||session.guardianId!==actor)throw Error('No se pudo renovar la sesión.');
      timer=setTimeout(()=>controller.abort(),process.env.EXPO_PUBLIC_LOCAL_DEMO_TUNNEL === '1' ? 25_000 : 15_000);
      const result=await scopedCommandClient(getSupabaseClient()).from('vaccine_administrations').select('*')
        .eq('child_id',targetChildId).eq('care_space_id',careSpaceId).order('administered_on',{ascending:true}).abortSignal(controller.signal);
      if(generation.current!==run||getSupabaseClient().getSession()?.guardianId!==actor||getActiveChild()?.childId!==targetChildId)return;
      if(result.error)throw Error('No se pudo cargar el historial de vacunas.');
      setAdministrations(result.data??[]);setHistoryScope(key);
    }catch{if(generation.current===run)setLoadError('No se pudo actualizar el historial de vacunas.');}
    finally{if(timer)clearTimeout(timer);if(generation.current===run)setIsLoading(false);}
  },[careSpaceId]);

  useFocusEffect(
    useCallback(() => {
      if (childId) {
        void loadAdministrations(childId);
      }
    }, [childId, loadAdministrations])
  );

  // Confirmar la declaración del tutor antes de actualizar la vista.
  const handleSaveAdministration = useCallback(async(data:GuardianVaccineInput)=>{
    if(!childId||!careSpaceId)throw Error('Selecciona un niño con acceso vigente.');
    const actor=getSupabaseClient().getSession()?.guardianId;
    const session=await getSupabaseClient().restoreSession();
    if(!session||session.guardianId!==actor)throw Error('No se pudo renovar tu sesión. Reintenta.');
    const record=await guardianVaccineWriter.save({childId,careSpaceId},data);
    if(getSupabaseClient().getSession()?.guardianId!==actor||getActiveChild()?.childId!==childId)throw Error('El niño activo o la sesión cambió.');
    setHistoryScope(actor+'|'+careSpaceId+'|'+childId);
    setAdministrations(previous=>historyScope===actor+'|'+careSpaceId+'|'+childId?[...previous.filter(row=>row.child_id===record.child_id&&row.care_space_id===record.care_space_id&&row.id!==record.id),record]:[record]);
    await loadAdministrations(childId,true);
  },[childId,careSpaceId,loadAdministrations,historyScope]);

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {loadError&&<View accessibilityRole="alert" style={{padding:16}}>
        <Text style={{color:theme.textPrimary}}>{loadError}</Text>
        <Pressable accessibilityRole="button" style={{minHeight:44,justifyContent:'center'}} onPress={()=>{if(childId)void loadAdministrations(childId,true);}}><Text style={{color:theme.textPrimary}}>Reintentar</Text></Pressable>
      </View>}
      <ExactVaccinesScreen
        key={viewKey}
        childName={childName}
        childAgeMonths={childAgeMonths}
        childBirthDate={childBirthDate||'Fecha no registrada'}
        administrations={historyScope===viewKey?administrations:[]}
        isLoading={isLoading}
        historyStatus={historyStatus}
        projection={showLocalProjection && session && childId && careSpaceId ? <LocalImmunizationProjection
          guardianId={session.guardianId} childId={childId} careSpaceId={careSpaceId}
        /> : undefined}
        onSaveAdministration={handleSaveAdministration}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

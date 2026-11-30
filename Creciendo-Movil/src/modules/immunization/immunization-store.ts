import { useState, useEffect } from 'react';
import { getActiveChild, getSupabaseClient, onActiveChildScopeChange } from '../platform/supabase-client';
import {guardianVaccineWriter} from './administration-writer';
import {scopedCommandClient} from '../platform/scoped-command';
import {
  ImmunizationScheduleSummary,
  VaccineDoseStatus,
  VaccineDoseStatusCode,
  AdministrationSource,
} from './immunization-contracts';

export interface AppliedVaccineRecord {
  id: string;
  doseId: string;
  childId: string;
  vaccineCode: string;
  doseNumber: number;
  administeredAt: string;
  clinicLocation?: string;
  lotNumber?: string;
  source: AdministrationSource;
  notes?: string;
  verificationPending?: boolean;
}

export interface CanonicalDoseDefinition {
  id: string;
  vaccineCode: string;
  vaccineName: string;
  doseNumber: number;
  targetAgeMonths: number;
  ageLabel: string;
  description: string;
}

export const CANONICAL_PAI_COLOMBIA: readonly CanonicalDoseDefinition[] = Object.freeze([
  // Recién Nacido (0 meses)
  {
    id: 'CO-PAI-BCG',
    vaccineCode: 'BCG',
    vaccineName: 'Tuberculosis (BCG)',
    doseNumber: 1,
    targetAgeMonths: 0,
    ageLabel: 'Recién Nacido',
    description: 'Dosis única al nacer para prevenir formas graves de tuberculosis infantil.',
  },
  {
    id: 'CO-PAI-HEPB-RN',
    vaccineCode: 'HEP_B',
    vaccineName: 'Hepatitis B (Dosis Neonatal)',
    doseNumber: 1,
    targetAgeMonths: 0,
    ageLabel: 'Recién Nacido',
    description: 'Primeras 12 horas de vida para prevenir transmisión perinatal.',
  },

  // 2 Meses
  {
    id: 'CO-PAI-PENTA-1',
    vaccineCode: 'PENTAVALENTE',
    vaccineName: 'Pentavalente (D1)',
    doseNumber: 1,
    targetAgeMonths: 2,
    ageLabel: '2 Meses',
    description: 'Protege contra Difteria, Tétanos, Tos ferina, Hepatitis B y Haemophilus influenzae b.',
  },
  {
    id: 'CO-PAI-POLIO-1',
    vaccineCode: 'POLIO_IPV',
    vaccineName: 'Poliomielitis Inyectable VIP (D1)',
    doseNumber: 1,
    targetAgeMonths: 2,
    ageLabel: '2 Meses',
    description: 'Primera dosis inyectable de virus inactivado contra la polio.',
  },
  {
    id: 'CO-PAI-ROTA-1',
    vaccineCode: 'ROTAVIRUS',
    vaccineName: 'Rotavirus (D1)',
    doseNumber: 1,
    targetAgeMonths: 2,
    ageLabel: '2 Meses',
    description: 'Vacuna oral para prevenir diarreas severas por rotavirus.',
  },
  {
    id: 'CO-PAI-NEUMO-1',
    vaccineCode: 'NEUMOCOCO',
    vaccineName: 'Neumococo Conjugada (D1)',
    doseNumber: 1,
    targetAgeMonths: 2,
    ageLabel: '2 Meses',
    description: 'Protege contra neumonía, meningitis y otitis por neumococo.',
  },

  // 4 Meses
  {
    id: 'CO-PAI-PENTA-2',
    vaccineCode: 'PENTAVALENTE',
    vaccineName: 'Pentavalente (D2)',
    doseNumber: 2,
    targetAgeMonths: 4,
    ageLabel: '4 Meses',
    description: 'Segunda dosis del esquema pentavalente.',
  },
  {
    id: 'CO-PAI-POLIO-2',
    vaccineCode: 'POLIO_IPV',
    vaccineName: 'Poliomielitis Inyectable VIP (D2)',
    doseNumber: 2,
    targetAgeMonths: 4,
    ageLabel: '4 Meses',
    description: 'Segunda dosis inyectable contra la polio.',
  },
  {
    id: 'CO-PAI-ROTA-2',
    vaccineCode: 'ROTAVIRUS',
    vaccineName: 'Rotavirus (D2)',
    doseNumber: 2,
    targetAgeMonths: 4,
    ageLabel: '4 Meses',
    description: 'Segunda dosis oral de protección gastrointestinal.',
  },
  {
    id: 'CO-PAI-NEUMO-2',
    vaccineCode: 'NEUMOCOCO',
    vaccineName: 'Neumococo Conjugada (D2)',
    doseNumber: 2,
    targetAgeMonths: 4,
    ageLabel: '4 Meses',
    description: 'Segunda dosis de protección neumocócica.',
  },

  // 6 Meses
  {
    id: 'CO-PAI-PENTA-3',
    vaccineCode: 'PENTAVALENTE',
    vaccineName: 'Pentavalente (D3)',
    doseNumber: 3,
    targetAgeMonths: 6,
    ageLabel: '6 Meses',
    description: 'Tercera dosis para completar el esquema primario pentavalente.',
  },
  {
    id: 'CO-PAI-POLIO-3',
    vaccineCode: 'POLIO_IPV',
    vaccineName: 'Poliomielitis Inyectable VIP (D3)',
    doseNumber: 3,
    targetAgeMonths: 6,
    ageLabel: '6 Meses',
    description: 'Tercera dosis de inmunización contra poliomielitis.',
  },
  {
    id: 'CO-PAI-FLU-1',
    vaccineCode: 'INFLUENZA',
    vaccineName: 'Influenza Estacional (D1)',
    doseNumber: 1,
    targetAgeMonths: 6,
    ageLabel: '6 Meses',
    description: 'Primera dosis de la vacuna contra la influenza estacional.',
  },

  // 7 Meses
  {
    id: 'CO-PAI-FLU-2',
    vaccineCode: 'INFLUENZA',
    vaccineName: 'Influenza Estacional (D2)',
    doseNumber: 2,
    targetAgeMonths: 7,
    ageLabel: '7 Meses',
    description: 'Segunda dosis al mes de la primera para inmunidad completa.',
  },

  // 12 Meses (1 Año)
  {
    id: 'CO-PAI-SRP-1',
    vaccineCode: 'TRIPLE_VIRAL',
    vaccineName: 'Triple Viral SRP (D1)',
    doseNumber: 1,
    targetAgeMonths: 12,
    ageLabel: '12 Meses (1 Año)',
    description: 'Protección contra Sarampión, Rubeola y Paperas.',
  },
  {
    id: 'CO-PAI-VAR-1',
    vaccineCode: 'VARICELA',
    vaccineName: 'Varicela (D1)',
    doseNumber: 1,
    targetAgeMonths: 12,
    ageLabel: '12 Meses (1 Año)',
    description: 'Primera dosis contra el virus de la varicela zóster.',
  },
  {
    id: 'CO-PAI-NEUMO-R',
    vaccineCode: 'NEUMOCOCO',
    vaccineName: 'Neumococo Conjugada (Refuerzo)',
    doseNumber: 3,
    targetAgeMonths: 12,
    ageLabel: '12 Meses (1 Año)',
    description: 'Dosis de refuerzo al cumplir el primer año de vida.',
  },
  {
    id: 'CO-PAI-HEPA-1',
    vaccineCode: 'HEPATITIS_A',
    vaccineName: 'Hepatitis A',
    doseNumber: 1,
    targetAgeMonths: 12,
    ageLabel: '12 Meses (1 Año)',
    description: 'Dosis única pediátrica para prevenir hepatitis A.',
  },

  // 18 Meses (1.5 Años)
  {
    id: 'CO-PAI-DPT-R1',
    vaccineCode: 'DPT',
    vaccineName: 'DPT (1er Refuerzo)',
    doseNumber: 4,
    targetAgeMonths: 18,
    ageLabel: '18 Meses (1.5 Años)',
    description: 'Primer refuerzo contra Difteria, Tétanos y Tos ferina.',
  },
  {
    id: 'CO-PAI-POLIO-R1',
    vaccineCode: 'POLIO_IPV',
    vaccineName: 'Poliomielitis (1er Refuerzo)',
    doseNumber: 4,
    targetAgeMonths: 18,
    ageLabel: '18 Meses (1.5 Años)',
    description: 'Primer refuerzo contra poliomielitis.',
  },
  {
    id: 'CO-PAI-FA-1',
    vaccineCode: 'FIEBRE_AMARILLA',
    vaccineName: 'Fiebre Amarilla',
    doseNumber: 1,
    targetAgeMonths: 18,
    ageLabel: '18 Meses (1.5 Años)',
    description: 'Dosis única oficial recomendada a los 18 meses.',
  },

  // 5 Años
  {
    id: 'CO-PAI-DPT-R2',
    vaccineCode: 'DPT',
    vaccineName: 'DPT (2do Refuerzo)',
    doseNumber: 5,
    targetAgeMonths: 60,
    ageLabel: '5 Años',
    description: 'Segundo refuerzo escolar de DPT.',
  },
  {
    id: 'CO-PAI-POLIO-R2',
    vaccineCode: 'POLIO_IPV',
    vaccineName: 'Poliomielitis (2do Refuerzo)',
    doseNumber: 5,
    targetAgeMonths: 60,
    ageLabel: '5 Años',
    description: 'Segundo refuerzo escolar contra poliomielitis.',
  },
  {
    id: 'CO-PAI-SRP-R',
    vaccineCode: 'TRIPLE_VIRAL',
    vaccineName: 'Triple Viral SRP (Refuerzo)',
    doseNumber: 2,
    targetAgeMonths: 60,
    ageLabel: '5 Años',
    description: 'Dosis de refuerzo escolar de Triple Viral.',
  },
]);

class ImmunizationStore {
  private loadGeneration=0;
  private loadController:AbortController|null=null;
  private currentScopeKey:string|null=null;
  private lastValidatedAt=0;
  private appliedRecords: Map<string, AppliedVaccineRecord> = new Map();
  private isLoading = false;
  private currentChildId: string | null = null;
  private listeners: Set<() => void> = new Set();

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    this.listeners.forEach((l) => {
      try {
        l();
      } catch (e) {
        console.error('[ImmunizationStore] Listener error:', e);
      }
    });
  }

  public getIsLoading(): boolean {
    return this.isLoading;
  }

  public invalidateScope():void{
    this.loadGeneration+=1;this.loadController?.abort();this.loadController=null;
    this.appliedRecords.clear();this.currentScopeKey=null;this.currentChildId=null;
    this.lastValidatedAt=0;this.isLoading=false;this.notify();
    if(this.listeners.size)void this.loadForCurrentChild().catch(()=>undefined);
  }

  public async loadForCurrentChild(force = false): Promise<void> {
    const child=getActiveChild(),actor=getSupabaseClient().getSession()?.guardianId,session=await getSupabaseClient().restoreSession();
    if(!child||!session){this.appliedRecords.clear();this.currentScopeKey=null;this.notify();return;}
    if(session.guardianId!==actor||getActiveChild()?.childId!==child.childId||getActiveChild()?.careSpaceId!==child.careSpaceId)return;
    const key=session.guardianId+'|'+child.careSpaceId+'|'+child.childId;
    if(!force&&this.currentScopeKey===key&&Date.now()-this.lastValidatedAt<60000&&Date.now()<session.expiresAt)return;
    if(this.currentScopeKey!==key)this.appliedRecords.clear();
    this.currentScopeKey=key;this.currentChildId=child.childId;this.isLoading=true;this.notify();
    const run=++this.loadGeneration;
    this.loadController?.abort();
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);this.loadController=controller;
    try{
      const result=await scopedCommandClient(getSupabaseClient()).from('vaccine_administrations').select('*')
        .eq('child_id',child.childId).eq('care_space_id',child.careSpaceId).order('administered_on',{ascending:true}).abortSignal(controller.signal);
      if(run!==this.loadGeneration||getSupabaseClient().getSession()?.guardianId!==session.guardianId||getActiveChild()?.childId!==child.childId||this.currentScopeKey!==key)return;
      if(result.error)throw Error('No se pudo actualizar el historial de vacunas.');
      this.appliedRecords.clear();
      for(const row of result.data??[]){
        const doseId=row.declared_vaccine_code??row.dose_label??row.id,def=CANONICAL_PAI_COLOMBIA.find(d=>d.id===doseId);
        if(this.appliedRecords.get(doseId)?.verificationPending===false&&row.confirmation_status==='draft')continue;
        this.appliedRecords.set(doseId,{id:row.id,doseId,childId:child.childId,vaccineCode:def?.vaccineCode??doseId,
          doseNumber:def?.doseNumber??1,administeredAt:row.administered_on,clinicLocation:row.provider_name??undefined,
          lotNumber:row.lot_number??undefined,notes:row.guardian_notes??undefined,
          source:row.provenance_type==='guardian'?'GUARDIAN_DECLARATION':'OFFICIAL_RECORD',verificationPending:row.confirmation_status!=='confirmed'});
      }
      this.lastValidatedAt=Date.now();
    }finally{clearTimeout(timer);if(this.currentScopeKey===key&&run===this.loadGeneration){this.loadController=null;this.isLoading=false;this.notify();}}
  }

  public getSummary(): ImmunizationScheduleSummary {
    const child = getActiveChild();
    const childId = child?.childId || 'default-child';
    const careSpaceId = child?.careSpaceId || 'default-care-space';

    const birthDate = child?.birthDate ? new Date(child.birthDate) : new Date();
    const now = new Date();
    const childAgeMonths = Math.max(
      0,
      (now.getFullYear() - birthDate.getFullYear()) * 12 + (now.getMonth() - birthDate.getMonth())
    );

    const owner=getSupabaseClient().getSession()?.guardianId;
    const records=this.currentScopeKey===owner+'|'+careSpaceId+'|'+childId?this.appliedRecords:new Map<string,AppliedVaccineRecord>();
    const doses: VaccineDoseStatus[] = CANONICAL_PAI_COLOMBIA.map((def) => {
      // 1. Coincidencia directa por ID
      let applied = records.get(def.id);

      // 2. Coincidencia secundaria si se registró por código o formulario
      if (!applied) {
        for (const rec of records.values()) {
          const matchCode =
            rec.vaccineCode === def.vaccineCode ||
            (rec.vaccineCode === 'PENTA' && def.vaccineCode === 'PENTAVALENTE') ||
            (rec.vaccineCode === 'HEPATITIS_B' && def.vaccineCode === 'HEP_B') ||
            (rec.vaccineCode === 'SRP' && def.vaccineCode === 'TRIPLE_VIRAL') ||
            (rec.doseId && rec.doseId.toUpperCase().includes(def.vaccineCode));

          if (matchCode && Number(rec.doseNumber) === Number(def.doseNumber)) {
            applied = rec;
            break;
          }
        }
      }

      let statusCode: VaccineDoseStatusCode = 'UPCOMING';
      if (applied) {
        statusCode = applied.verificationPending ? 'NEEDS_REVIEW' : 'APPLIED';
      } else if (childAgeMonths > def.targetAgeMonths + 2) {
        statusCode = 'OVERDUE';
      } else if (childAgeMonths >= def.targetAgeMonths) {
        statusCode = 'PENDING';
      } else {
        statusCode = 'UPCOMING';
      }

      // Calcular fecha estimada de aplicación según fecha de nacimiento
      const dueDate = new Date(birthDate);
      dueDate.setMonth(dueDate.getMonth() + def.targetAgeMonths);

      return {
        id: def.id,
        vaccineCode: def.vaccineCode,
        vaccineName: def.vaccineName,
        doseNumber: def.doseNumber,
        targetAgeMonths: def.targetAgeMonths,
        statusCode,
        dueDate: dueDate.toISOString().slice(0, 10),
        appliedDate: applied?.administeredAt ? applied.administeredAt.slice(0, 10) : undefined,
        source: applied?.source,
        notes: applied?.notes || def.description,
      };
    });

    return {
      childId,
      careSpaceId,
      packageInfo: {
        jurisdiction: 'CO_PAI',
        packageVersion: '2026.basic.1',
        effectiveDate: '2026-01-01',
      },
      doses,
      evaluatedAt: new Date().toISOString(),
    };
  }

  public async recordDose(params: {
    doseId: string;
    vaccineCode?: string;
    doseNumber?: number;
    administeredAt?: string;
    clinicLocation?: string;
    lotNumber?: string;
    notes?: string;
  }): Promise<boolean> {
    const child=getActiveChild(),initialActor=getSupabaseClient().getSession()?.guardianId,session=await getSupabaseClient().restoreSession();
    if(!child||!session)throw Error('Selecciona un niño con una sesión vigente.');
    if(session.guardianId!==initialActor||getActiveChild()?.childId!==child.childId)throw Error('El niño activo o la sesión cambió.');
    const actor=session.guardianId,key=actor+'|'+child.careSpaceId+'|'+child.childId;
    const def=CANONICAL_PAI_COLOMBIA.find(d=>d.id===params.doseId);
    const record=await guardianVaccineWriter.save({childId:child.childId,careSpaceId:child.careSpaceId},{
      vaccineCode:params.doseId,vaccineName:def?.vaccineName??params.vaccineCode??params.doseId,
      administeredOn:(params.administeredAt??new Date().toLocaleDateString('sv-SE')).slice(0,10),
      clinic:params.clinicLocation,lotNumber:params.lotNumber,notes:params.notes,
    });
    if(getSupabaseClient().getSession()?.guardianId!==actor||getActiveChild()?.childId!==child.childId)throw Error('El niño activo o la sesión cambió.');
    this.loadGeneration+=1;this.loadController?.abort();this.loadController=null;this.isLoading=false;
    if(this.currentScopeKey!==key)this.appliedRecords.clear();this.currentScopeKey=key;this.currentChildId=child.childId;
    this.appliedRecords.set(params.doseId,{id:record.id,doseId:params.doseId,childId:child.childId,
      vaccineCode:params.vaccineCode??def?.vaccineCode??params.doseId,doseNumber:params.doseNumber??def?.doseNumber??1,
      administeredAt:record.administered_on,clinicLocation:record.provider_name??undefined,lotNumber:record.lot_number??undefined,
      notes:record.guardian_notes??undefined,source:'GUARDIAN_DECLARATION',verificationPending:true});
    this.lastValidatedAt=Date.now();this.notify();return true;
  }
}

export const immunizationStore = new ImmunizationStore();
if(typeof onActiveChildScopeChange==='function')onActiveChildScopeChange(()=>immunizationStore.invalidateScope());
const authRuntime=getSupabaseClient();
let currentActor=authRuntime.getSession()?.guardianId;
if(typeof authRuntime.onAuthStateChange==='function')authRuntime.onAuthStateChange((_event,session)=>{
 if(session?.guardianId!==currentActor){currentActor=session?.guardianId;immunizationStore.invalidateScope();}
});

export function useImmunizationState(): {
  summary: ImmunizationScheduleSummary;
  isLoading: boolean;
  reload: () => Promise<void>;
  recordDose: (params: {
    doseId: string;
    vaccineCode?: string;
    doseNumber?: number;
    administeredAt?: string;
    clinicLocation?: string;
    lotNumber?: string;
    notes?: string;
  }) => Promise<boolean>;
} {
  const [,setRevision]=useState(0);
  const [isLoading, setIsLoading] = useState(() => immunizationStore.getIsLoading());

  useEffect(() => {
    void immunizationStore.loadForCurrentChild().catch(()=>undefined);
    const unsubscribe = immunizationStore.subscribe(() => {
      setRevision(value=>value+1);
      setIsLoading(immunizationStore.getIsLoading());
    });
    return unsubscribe;
  }, []);

  return {
    summary:immunizationStore.getSummary(),
    isLoading,
    reload: () => immunizationStore.loadForCurrentChild(true),
    recordDose: (params) => immunizationStore.recordDose(params),
  };
}

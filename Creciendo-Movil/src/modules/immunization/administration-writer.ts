import * as Crypto from 'expo-crypto';
import {getActiveChild,getSupabaseClient} from '../platform/supabase-client';
import {performScopedRpc} from '../platform/scoped-command';
export interface GuardianVaccineInput {vaccineCode:string;vaccineName:string;administeredOn:string;clinic?:string;lotNumber?:string;notes?:string;}
export interface GuardianVaccineRecord {id:string;child_id:string;care_space_id:string;dose_label:string;administered_on:string;declared_vaccine_code:string;declared_vaccine_name:string;provider_name:string|null;lot_number:string|null;guardian_notes:string|null;confirmation_status:'draft';provenance_type:'guardian';}
interface Scope {actor:string;childId:string;careSpaceId:string;}
interface Ports {scope():Scope|null;rpc(name:string,args:Record<string,unknown>):Promise<{data:unknown;error:unknown}>;hash(text:string):Promise<string>;randomId():string;}
const uuid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/iu;
export class GuardianVaccineWriter {
 private keys=new Map<string,string>();private busy=new Set<string>();
 constructor(private readonly ports:Ports){}
 async save(target:{childId:string;careSpaceId:string},input:GuardianVaccineInput):Promise<GuardianVaccineRecord>{
  const s=this.ports.scope(),scope=s?{...s}:null;
  if(!scope||scope.childId!==target.childId||scope.careSpaceId!==target.careSpaceId||![scope.actor,scope.childId,scope.careSpaceId].every(x=>uuid.test(x)))throw Error('Selecciona un niño con acceso vigente.');
  const assert=()=>{const c=this.ports.scope();if(!c||c.actor!==scope.actor||c.childId!==scope.childId||c.careSpaceId!==scope.careSpaceId)throw Error('El niño activo o la sesión cambió. Abre de nuevo el registro.');};
  const value={...input,vaccineName:input.vaccineName.trim(),clinic:input.clinic?.trim()||null,lotNumber:input.lotNumber?.trim()||null,notes:input.notes?.trim()||null};
  const date=new Date(value.administeredOn+'T00:00:00.000Z');
  if(!/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/u.test(value.vaccineCode)||!value.vaccineName||value.vaccineName.length>160||!/^\d{4}-\d{2}-\d{2}$/u.test(value.administeredOn)||!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==value.administeredOn)throw Error('Revisa la vacuna y la fecha.');
  const lock=scope.actor+':'+scope.childId;if(this.busy.has(lock))throw Error('La vacuna ya se está guardando.');this.busy.add(lock);
  try{
   const h=await this.ports.hash(JSON.stringify({scope,value}));assert();if(!/^[a-f0-9]{64}$/u.test(h))throw Error('No se pudo preparar la confirmación.');
   let key=this.keys.get(h);if(!key){if(this.keys.size>=32)throw Error('Cierra el formulario y reintenta.');const id=this.ports.randomId();if(!uuid.test(id))throw Error('No se pudo preparar la confirmación.');key='guardian-vaccine:'+id;this.keys.set(h,key);}
   const result=await this.ports.rpc('record_guardian_vaccine_declaration',{p_child_id:scope.childId,p_vaccine_code:value.vaccineCode,p_vaccine_name:value.vaccineName,p_administered_on:value.administeredOn,p_clinic:value.clinic,p_lot_number:value.lotNumber,p_notes:value.notes,p_idempotency_key:key,p_confirmed:true});assert();
   const r=result.data as Record<string,unknown>|null,row=r?.administration as GuardianVaccineRecord|undefined;
   if(result.error||!r||r.version!=='guardian-vaccine.v1'||r.status!=='declared'||r.verification!=='pending'||!['created','idempotent_replay'].includes(String(r.outcome))||!row||!uuid.test(row.id)||row.child_id!==scope.childId||row.care_space_id!==scope.careSpaceId||row.dose_label!==value.vaccineCode||row.declared_vaccine_code!==value.vaccineCode||row.declared_vaccine_name!==value.vaccineName||row.administered_on!==value.administeredOn||row.provider_name!==value.clinic||row.lot_number!==value.lotNumber||row.guardian_notes!==value.notes||row.confirmation_status!=='draft'||row.provenance_type!=='guardian')throw Error('No se pudo confirmar el registro de la vacuna. Reintenta con los mismos datos.');
   this.keys.delete(h);return {...row};
  }catch(error){assert();throw error instanceof Error&&/vacuna|niño|registro|confirmación/u.test(error.message)?error:Error('No se pudo confirmar el registro de la vacuna. Reintenta con los mismos datos.');}
  finally{this.busy.delete(lock);}
 }
}
export const guardianVaccineWriter=new GuardianVaccineWriter({
 scope:()=>{const s=getSupabaseClient().getSession(),c=getActiveChild();return s&&c?{actor:s.guardianId,childId:c.childId,careSpaceId:c.careSpaceId}:null;},
 rpc:(name,args)=>performScopedRpc(getSupabaseClient(),name,args),
 hash:text=>Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256,text),randomId:()=>Crypto.randomUUID(),
});

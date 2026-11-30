export type MilestoneDomain='movement'|'communication'|'interaction'|'exploration'|'routines';
export interface GuardianMilestone {id:string;text:string;domain:MilestoneDomain;isCustom?:boolean;achieved:boolean;deleted?:boolean;achievedAt?:string;}
interface Scope {actor:string;childId:string;careSpaceId:string;}
interface Ports {scope():Scope|null;latest(scope:Scope,title:string):Promise<string|null>;rpc(name:string,args:Record<string,unknown>):Promise<{data:unknown;error:unknown}>;hash(text:string):Promise<string>;randomId():string;now():string;}
const uuid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/iu;
const domains=['movement','communication','interaction','exploration','routines'];
export function parseGuardianMilestones(rows:readonly {title?:string;observation?:string;created_at?:string;observed_on?:string}[]):GuardianMilestone[]{
 const states=new Map<string,GuardianMilestone>();
 for(const row of rows){if(!row.title?.startsWith('Hito:')||!row.observation)continue;
  try{const value=JSON.parse(row.observation);if(value.version!=='guardian-milestone.v1'||value.id!==row.title.slice(5)||typeof value.text!=='string'||!value.text.trim()||!domains.includes(value.domain)||typeof value.achieved!=='boolean'||typeof value.isCustom!=='boolean'||typeof value.deleted!=='boolean')continue;
   if(!states.has(value.id))states.set(value.id,{id:value.id,text:value.text,domain:value.domain,achieved:value.achieved,isCustom:value.isCustom,deleted:value.deleted,achievedAt:value.achieved?row.observed_on??row.created_at:undefined});
  }catch{}
 }return [...states.values()];
}
export class MilestoneWriter {
 private attempts=new Map<string,{key:string;date:string;predecessor:string|null;busy:boolean}>();
 private busyMilestones=new Set<string>();
 constructor(private readonly ports:Ports){}
 async save(target:{childId:string;careSpaceId:string},value:GuardianMilestone):Promise<void>{
  const current=this.ports.scope();const scope=current?{...current}:null;
  const assert=()=>{const s=this.ports.scope();if(!s||!scope||s.actor!==scope.actor||s.childId!==scope.childId||s.careSpaceId!==scope.careSpaceId)throw Error('El niño activo o la sesión cambió. Abre de nuevo sus hitos.');};
  if(!scope||scope.childId!==target.childId||scope.careSpaceId!==target.careSpaceId||![scope.actor,scope.childId,scope.careSpaceId].every(x=>uuid.test(x)))throw Error('Selecciona un niño con acceso vigente.');
  if(!/^[A-Za-z0-9._:-]{1,140}$/u.test(value.id)||!value.text.trim()||value.text.length>1000||!domains.includes(value.domain))throw Error('Revisa el texto del hito.');
  const lock=scope.actor+':'+scope.childId+':'+value.id;
  if(this.busyMilestones.has(lock))throw Error('El hito ya se está guardando.');this.busyMilestones.add(lock);
  try{
  const title='Hito:'+value.id;
  const observation=JSON.stringify({version:'guardian-milestone.v1',id:value.id,text:value.text,domain:value.domain,isCustom:!!value.isCustom,achieved:value.achieved,deleted:!!value.deleted});
  const fingerprint=await this.ports.hash(JSON.stringify({scope,observation}));assert();
  if(!/^[a-f0-9]{64}$/u.test(fingerprint))throw Error('No se pudo preparar el hito.');
  let attempt=this.attempts.get(fingerprint);
  if(!attempt){if(this.attempts.size>=32)throw Error('Cierra el formulario y reintenta.');
   const predecessor=await this.ports.latest(scope,title);assert();
   if(predecessor!==null&&!uuid.test(predecessor))throw Error('No se pudo verificar el último registro del hito.');
   const nonce=this.ports.randomId();if(!uuid.test(nonce))throw Error('No se pudo preparar el hito.');
   attempt={key:'milestone:'+nonce,date:this.ports.now().slice(0,10),predecessor,busy:false};this.attempts.set(fingerprint,attempt);
  }
  if(attempt.busy)throw Error('El hito ya se está guardando.');attempt.busy=true;
  try{
   const confirmation=await this.ports.hash('confirmed-milestone.v1:'+fingerprint);assert();
   const result=await this.ports.rpc('record_development_observation',{p_care_space_id:scope.careSpaceId,p_child_id:scope.childId,p_milestone_id:null,p_domain:'general',p_title:title,p_observation:observation,p_observed_on:attempt.date,p_status:value.deleted?'entered_in_error':value.achieved?'achieved':'observed',p_provenance_type:'guardian',p_idempotency_key:attempt.key,p_input_sha256:fingerprint,p_confirmation_sha256:confirmation,p_supersedes_observation_id:attempt.predecessor,p_document_ids:[]});assert();
   const row=Array.isArray(result.data)&&result.data.length===1?result.data[0]:null;
   if(result.error||!row||!uuid.test(row.observation_id)||!['created','idempotent_replay'].includes(row.outcome))throw Error('No se pudo confirmar el guardado del hito. Reintenta con los mismos datos.');
   this.attempts.delete(fingerprint);
  }catch(error){assert();throw error instanceof Error&&/niño|hito/u.test(error.message)?error:Error('No se pudo confirmar el guardado del hito. Reintenta con los mismos datos.');}
  finally{attempt.busy=false;}
  }finally{this.busyMilestones.delete(lock);}
 }
}

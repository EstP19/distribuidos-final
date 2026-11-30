export interface ChildProfilePatch {
 name?:string;allergies?:string;history?:string;bloodType?:string;
 birthWeightKg?:number;birthHeightCm?:number;birthHeadCm?:number;
}
interface Ports {actor():string|null;rpc(name:string,args:Record<string,unknown>):Promise<{data:unknown;error:unknown}>;hash(value:string):Promise<string>;randomId():string;}
export interface ChildRemovalReceipt {version:'child-deletion.v1';status:'queued'|'detached';requestId:string;childId:string;accessRevoked:true;}
const uuid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/iu;
/** Local state changes only after an actor-pinned, child-bound server receipt. */
export class ChildProfileCommands {
 private readonly keys=new Map<string,string>();
 constructor(private readonly ports:Ports){}
 private releaseKey(key:string){for(const [hash,value]of this.keys)if(value===key)this.keys.delete(hash);}
 private scope(childId:string){const actor=this.ports.actor();if(!actor||!uuid.test(actor)||!uuid.test(childId))throw Error('Inicia sesión y selecciona un niño con acceso vigente.');return {actor,assert:()=>{if(this.ports.actor()!==actor)throw Error('La sesión cambió. Abre de nuevo el perfil.');}};}
 private async key(actor:string,childId:string,action:string,value:unknown){const h=await this.ports.hash(JSON.stringify({actor,childId,action,value}));if(!/^[a-f0-9]{64}$/u.test(h))throw Error('No se pudo preparar la confirmación.');let key=this.keys.get(h);if(!key){if(this.keys.size>=64)throw Error('Cierra el formulario y vuelve a intentar.');const nonce=this.ports.randomId();if(!uuid.test(nonce))throw Error('No se pudo preparar la confirmación.');key=action+':'+nonce;this.keys.set(h,key);}return key;}
 async save(childId:string,patch:ChildProfilePatch):Promise<void>{
  const scope=this.scope(childId);const snapshot=Object.fromEntries(Object.entries(patch).filter(([,v])=>v!==undefined));
  const allowed=['name','allergies','history','bloodType','birthWeightKg','birthHeightCm','birthHeadCm'];
  if(!Object.keys(snapshot).length||Object.entries(snapshot).some(([field,value])=>!allowed.includes(field)||(field.startsWith('birth')?(typeof value!=='number'||!Number.isFinite(value)):(typeof value!=='string'||!value.trim()))))throw Error('Revisa los datos del perfil.');
  const key=await this.key(scope.actor,childId,'profile',snapshot);scope.assert();
  let result;try{result=await this.ports.rpc('update_guardian_child_profile',{p_child_id:childId,p_patch:snapshot,p_idempotency_key:key});}catch{throw Error('No se pudo confirmar el guardado. Reintenta con los mismos datos.');}
  scope.assert();const r=result.data as Record<string,unknown>|null;
  if(result.error||!r||r.version!=='child-profile.v1'||r.status!=='saved'||r.childId!==childId)throw Error('No se pudieron guardar los cambios del perfil. Revisa tu conexión y tus permisos.');
  this.releaseKey(key);
 }
 async remove(childId:string):Promise<ChildRemovalReceipt>{
  const scope=this.scope(childId);const key=await this.key(scope.actor,childId,'remove-child',null);scope.assert();
  let result;try{result=await this.ports.rpc('request_child_deletion',{p_child_id:childId,p_idempotency_key:key});}catch{throw Error('No se pudo confirmar el retiro del perfil. Reintenta.');}
  scope.assert();const r=result.data as Record<string,unknown>|null;
  if(result.error||!r||r.version!=='child-deletion.v1'||!['queued','detached'].includes(String(r.status))||r.childId!==childId||r.accessRevoked!==true||typeof r.requestId!=='string'||!uuid.test(r.requestId))throw Error('No se pudo confirmar el retiro del perfil. Tus datos locales se conservaron.');
  this.releaseKey(key);
  return r as unknown as ChildRemovalReceipt;
 }
}

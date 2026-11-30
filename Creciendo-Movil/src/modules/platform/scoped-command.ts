import {createClient} from '@supabase/supabase-js';
interface Runtime {getSession():{accessToken:string;guardianId:string}|null;getUrl():string;getAnonKey():string;}
export function scopedCommandClient(runtime:Runtime){
 const current=runtime.getSession();if(!current?.accessToken)throw Error('Inicia sesión para continuar.');
 const session={...current};
 return createClient(runtime.getUrl(),runtime.getAnonKey(),{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{headers:{Authorization:'Bearer '+session.accessToken}}});
}
export async function performScopedRpc(runtime:Runtime,name:string,args:Record<string,unknown>){
 const client=scopedCommandClient(runtime),controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),20_000);
 try{const result=await client.rpc(name,args).abortSignal(controller.signal);return {data:result.data as unknown,error:result.error};}
 finally{clearTimeout(timer);}
}

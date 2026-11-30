import {createHash} from 'node:crypto';
import {MilestoneWriter,parseGuardianMilestones} from './milestone-writer';
const scope={actor:'10000000-0000-4000-8000-000000000001',childId:'10000000-0000-4000-8000-000000000002',careSpaceId:'10000000-0000-4000-8000-000000000003'};
const value={id:'fixture',text:'Synthetic observation',domain:'routines' as const,achieved:true};
function setup(){let s:typeof scope|null=scope;const rpc=jest.fn().mockResolvedValue({data:[{observation_id:'10000000-0000-4000-8000-000000000050',outcome:'created'}],error:null});const latest=jest.fn().mockResolvedValue('10000000-0000-4000-8000-000000000040');let n=50;const writer=new MilestoneWriter({scope:()=>s,rpc,latest,hash:async t=>createHash('sha256').update(t).digest('hex'),randomId:()=>`10000000-0000-4000-8000-${String(++n).padStart(12,'0')}`,now:()=> '2026-11-03T12:00:00.000Z'});return {writer,rpc,latest,change:()=>{s=null;}};}
test('toggle-off appends a superseding observation instead of deleting clinical rows',async()=>{const {writer,rpc}=setup();await writer.save(scope,{...value,achieved:false});expect(rpc).toHaveBeenCalledWith('record_development_observation',expect.objectContaining({p_domain:'general',p_status:'observed',p_supersedes_observation_id:'10000000-0000-4000-8000-000000000040'}));});
test('lost receipt retries the identical key and predecessor',async()=>{const {writer,rpc,latest}=setup();rpc.mockRejectedValueOnce(Error('offline'));await expect(writer.save(scope,value)).rejects.toThrow();await writer.save(scope,value);expect(rpc.mock.calls[0][1]).toEqual(rpc.mock.calls[1][1]);expect(latest).toHaveBeenCalledTimes(1);});
test('later confirmed actions get new keys, while revoked scope never writes',async()=>{const {writer,rpc,change}=setup();await writer.save(scope,value);await writer.save(scope,{...value,achieved:false});await writer.save(scope,value);expect(new Set(rpc.mock.calls.map(c=>c[1].p_idempotency_key)).size).toBe(3);change();await expect(writer.save(scope,value)).rejects.toThrow();expect(rpc).toHaveBeenCalledTimes(3);});
test('reads only valid versioned observations and preserves the newest tombstone',()=>{const o=JSON.stringify({version:'guardian-milestone.v1',...value,isCustom:true,deleted:true});expect(parseGuardianMilestones([{title:'Hito:fixture',observation:o},{title:'Hito:fixture',observation:o.replace('true','false')},{title:'Control',observation:o}])).toMatchObject([{id:'fixture',deleted:true}]);});

test('a double tap cannot race predecessor lookup or create two commands',async()=>{
 const {writer,rpc,latest}=setup();let resolve!:(id:null)=>void;
 latest.mockImplementationOnce(()=>new Promise(r=>{resolve=r;}));
 const first=writer.save(scope,value);
 await expect(writer.save(scope,value)).rejects.toThrow(/guardando/);
 await Promise.resolve();await Promise.resolve();resolve(null);await first;
 expect(latest).toHaveBeenCalledTimes(1);expect(rpc).toHaveBeenCalledTimes(1);
});

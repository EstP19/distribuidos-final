import React from 'react';
import {createHash} from 'node:crypto';
import {act,render} from '@testing-library/react-native';
import VaccinesRoute from '../../src/app/(app)/(tabs)/vaccines';
const mockDigest=(value:string)=>createHash('sha256').update(value).digest('hex');

const mockActor='10000000-0000-4000-8000-000000000001';
const mockChild='10000000-0000-4000-8000-000000000002';
const mockSpace='10000000-0000-4000-8000-000000000003';
let mockCurrentChild=mockChild;
let mockScreen:any;
let mockRecords:any[]=[];
const mockRpc=jest.fn(),mockInsert=jest.fn();
jest.mock('expo-router',()=>({useFocusEffect:jest.fn()}));
jest.mock('expo-crypto',()=>({CryptoDigestAlgorithm:{SHA256:'SHA256'},randomUUID:()=> '10000000-0000-4000-8000-000000000099',digestStringAsync:async(_:unknown,value:string)=>mockDigest(value)}));
jest.mock('../../src/screens/immunization/ExactVaccinesScreen',()=>({ExactVaccinesScreen:(props:any)=>{mockScreen=props;return null;}}));
jest.mock('../../src/context/ActiveChildContext',()=>({useActiveChild:()=>({activeChild:{id:mockChild,careSpaceId:mockSpace,firstName:'Fixture',birthDate:'2025-01-01'},childrenList:[]})}));
jest.mock('../../src/ui/semantic-theme',()=>({useCreciendoTheme:()=>({background:'#fff'})}));
jest.mock('../../src/modules/platform/supabase-client',()=>({
 getActiveChild:()=>({childId:mockCurrentChild,careSpaceId:mockSpace}),
 getSupabaseClient:()=>({getSession:()=>({guardianId:mockActor,accessToken:'fixture-token'}),restoreSession:async()=>({guardianId:mockActor})}),
}));
jest.mock('../../src/modules/platform/scoped-command',()=>({
 performScopedRpc:(...args:unknown[])=>mockRpc(...args),
 scopedCommandClient:()=>({from:()=>{const chain:any={select:()=>chain,eq:()=>chain,order:()=>chain,insert:mockInsert,abortSignal:async()=>({data:mockRecords,error:null})};return chain;}}),
}));
const form={vaccineCode:'CO-PAI-BCG',vaccineName:'BCG',administeredOn:'2026-11-03',clinic:'Synthetic clinic',lotNumber:'QA15',notes:'Synthetic note'};
beforeEach(()=>{
 jest.clearAllMocks();mockCurrentChild=mockChild;mockRecords=[];
 mockRpc.mockImplementation(async(_runtime:unknown,_name:string,args:any)=>{
  const row={id:'10000000-0000-4000-8000-000000000050',child_id:mockChild,care_space_id:mockSpace,dose_label:args.p_vaccine_code,declared_vaccine_code:args.p_vaccine_code,declared_vaccine_name:args.p_vaccine_name,administered_on:args.p_administered_on,provider_name:args.p_clinic,lot_number:args.p_lot_number,guardian_notes:args.p_notes,confirmation_status:'draft',provenance_type:'guardian'};
  mockRecords=[row];return {data:{version:'guardian-vaccine.v1',status:'declared',verification:'pending',outcome:'created',administration:row},error:null};
 });
});
test('the real vaccine route uses a confirmed declaration RPC while direct inserts stay denied',async()=>{
 await render(<VaccinesRoute/>);
 await act(async()=>{await mockScreen.onSaveAdministration(form);});
 expect(mockRpc).toHaveBeenCalledWith(expect.anything(),'record_guardian_vaccine_declaration',expect.objectContaining({p_child_id:mockChild,p_confirmed:true,p_notes:form.notes,p_lot_number:form.lotNumber}));
 expect(mockInsert).not.toHaveBeenCalled();
 expect(mockScreen.administrations).toMatchObject([{confirmation_status:'draft',guardian_notes:form.notes}]);
});
test('a denied save does not update the visible history',async()=>{
 mockRpc.mockResolvedValue({data:null,error:{code:'42501'}});
 await render(<VaccinesRoute/>);
 await act(async()=>{await expect(mockScreen.onSaveAdministration(form)).rejects.toThrow();});
 expect(mockScreen.administrations).toEqual([]);expect(mockInsert).not.toHaveBeenCalled();
});
test('a form captured for one child cannot save after switching children',async()=>{
 await render(<VaccinesRoute/>);mockCurrentChild='10000000-0000-4000-8000-000000000004';
 await act(async()=>{await expect(mockScreen.onSaveAdministration(form)).rejects.toThrow();});
 expect(mockRpc).not.toHaveBeenCalled();
});

import { updateChildProfileInSupabase,getSupabaseClient,resetSupabaseClientInstance } from './supabase-client';
import { StorageService } from '../../services/storage';
import {performScopedRpc} from './scoped-command';
import * as Crypto from 'expo-crypto';
import {createHash} from 'node:crypto';
jest.mock('./scoped-command',()=>({performScopedRpc:jest.fn()}));
const childId='00000000-0000-4000-8000-000000000001';
const session={guardianId:'00000000-0000-4000-8000-000000000002',accessToken:'fixture-token',refreshToken:'fixture-refresh',expiresAt:Date.now()+3600000};
beforeEach(async()=>{
 jest.mocked(performScopedRpc).mockReset();
 jest.spyOn(Crypto,'digestStringAsync').mockImplementation(async(_algorithm,value)=>createHash('sha256').update(value).digest('hex'));
 jest.spyOn(Crypto,'randomUUID').mockReturnValue('00000000-0000-4000-8000-000000000099');
 resetSupabaseClientInstance();getSupabaseClient().setSession(session);await StorageService.setItem(`child_profile_${childId}`,{birthHeightCm:49});
});
afterEach(()=>{jest.restoreAllMocks();getSupabaseClient().setSession(null);});
test('persists birth edits through the authorized RPC before updating local metadata',async()=>{
  jest.mocked(performScopedRpc).mockResolvedValue({data:{version:'child-profile.v1',status:'saved',childId},error:null});
  expect((await updateChildProfileInSupabase(childId,{birthWeightKg:3.2,birthHeightCm:50.25,birthHeadCm:34.5})).success).toBe(true);
  expect(performScopedRpc).toHaveBeenCalledWith(expect.anything(),'update_guardian_child_profile',expect.objectContaining({p_child_id:childId,p_patch:{birthWeightKg:3.2,birthHeightCm:50.25,birthHeadCm:34.5}}));
  expect(await StorageService.getItem(`child_profile_${childId}`)).toEqual(expect.objectContaining({birthHeightCm:50.25,birthHeadCm:34.5}));
});
test('keeps the previous local value when persistence rejects the birth edit',async()=>{
  jest.mocked(performScopedRpc).mockRejectedValue(Error('permission denied'));
  expect((await updateChildProfileInSupabase(childId,{birthHeightCm:50})).success).toBe(false);
  expect(await StorageService.getItem(`child_profile_${childId}`)).toEqual({birthHeightCm:49});
});
test('rejects non-finite values before serializing them to a null RPC argument',async()=>{
  expect((await updateChildProfileInSupabase(childId,{birthHeightCm:Number.NaN})).success).toBe(false);
  expect(performScopedRpc).not.toHaveBeenCalled();
});

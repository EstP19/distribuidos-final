import { immunizationStore, CANONICAL_PAI_COLOMBIA } from './immunization-store';

const mockActor='10000000-0000-4000-8000-000000000001';
const mockChild='10000000-0000-4000-8000-000000000002';
const mockSpace='10000000-0000-4000-8000-000000000003';
let mockCurrentActor=mockActor;
let mockCurrentChild=mockChild;
const mockSave=jest.fn();
const mockLoad=jest.fn();
let mockScopeListener:(()=>void)|undefined;
jest.mock('../platform/supabase-client',()=>({
  getActiveChild:()=>({childId:mockCurrentChild,careSpaceId:mockSpace,birthDate:'2025-01-01'}),
  getSupabaseClient:()=>({getSession:()=>({guardianId:mockCurrentActor}),restoreSession:async()=>({guardianId:mockCurrentActor,expiresAt:Date.now()+60000})}),
  onActiveChildScopeChange:(listener:()=>void)=>{mockScopeListener=listener;return ()=>undefined;},
}));
jest.mock('./administration-writer',()=>({guardianVaccineWriter:{save:(...args:unknown[])=>mockSave(...args)}}));
jest.mock('../platform/scoped-command',()=>({scopedCommandClient:()=>({from:()=>{const chain:any={select:()=>chain,eq:()=>chain,order:()=>chain,abortSignal:()=>mockLoad()};return chain;}})}));
beforeEach(()=>{mockCurrentActor=mockActor;mockCurrentChild=mockChild;mockLoad.mockReset().mockResolvedValue({data:[],error:null});mockSave.mockReset().mockResolvedValue({id:'fixture',administered_on:'2025-01-01',provider_name:'Hospital Infantil',guardian_notes:'Synthetic note'});});

describe('immunizationStore', () => {
  it('exposes the official canonical PAI Colombia schedule', () => {
    expect(CANONICAL_PAI_COLOMBIA.length).toBeGreaterThan(15);
    const bcg = CANONICAL_PAI_COLOMBIA.find((d) => d.vaccineCode === 'BCG');
    expect(bcg).toBeDefined();
    expect(bcg?.targetAgeMonths).toBe(0);

    const penta1 = CANONICAL_PAI_COLOMBIA.find((d) => d.id === 'CO-PAI-PENTA-1');
    expect(penta1).toBeDefined();
    expect(penta1?.targetAgeMonths).toBe(2);
  });

  it('generates an initial summary with doses in pending or upcoming status', () => {
    const summary = immunizationStore.getSummary();
    expect(summary).toBeDefined();
    expect(summary.packageInfo.jurisdiction).toBe('CO_PAI');
    expect(summary.doses.length).toEqual(CANONICAL_PAI_COLOMBIA.length);
  });

  it('notifies subscribers and updates summary when a dose is recorded', async () => {
    const listener = jest.fn();
    const unsubscribe = immunizationStore.subscribe(listener);

    const recorded = await immunizationStore.recordDose({
      doseId: 'CO-PAI-BCG',
      vaccineCode: 'BCG',
      doseNumber: 1,
      administeredAt: '2025-01-01',
      clinicLocation: 'Hospital Infantil',
    });

    expect(recorded).toBe(true);
    expect(listener).toHaveBeenCalled();

    const updatedSummary = immunizationStore.getSummary();
    const bcgDose = updatedSummary.doses.find((d) => d.id === 'CO-PAI-BCG');
    expect(bcgDose?.statusCode).toBe('NEEDS_REVIEW');
    expect(bcgDose?.source).toBe('GUARDIAN_DECLARATION');
    expect(bcgDose?.appliedDate).toBe('2025-01-01');

    unsubscribe();
  });

  it('a denied write leaves existing records unchanged',async()=>{
    mockSave.mockRejectedValueOnce(Error('permission denied'));
    await expect(immunizationStore.recordDose({doseId:'CO-PAI-PENTA-1'})).rejects.toThrow();
    expect(immunizationStore.getSummary().doses.find(d=>d.id==='CO-PAI-PENTA-1')?.statusCode).not.toBe('NEEDS_REVIEW');
  });

  it('hides another child or guardian records and rejects a scope change during save',async()=>{
    await immunizationStore.recordDose({doseId:'CO-PAI-BCG'});
    mockCurrentChild='10000000-0000-4000-8000-000000000004';
    expect(immunizationStore.getSummary().doses.some(d=>d.statusCode==='NEEDS_REVIEW')).toBe(false);
    mockCurrentChild=mockChild;mockCurrentActor='10000000-0000-4000-8000-000000000005';
    expect(immunizationStore.getSummary().doses.some(d=>d.statusCode==='NEEDS_REVIEW')).toBe(false);
    mockCurrentActor=mockActor;
    mockSave.mockImplementationOnce(async()=>{mockCurrentChild='10000000-0000-4000-8000-000000000004';return {id:'fixture',administered_on:'2025-01-01'};});
    await expect(immunizationStore.recordDose({doseId:'CO-PAI-BCG'})).rejects.toThrow(/cambió/);
  });
  it('immediately invalidates subscribed screen state when the active child changes',async()=>{
    await immunizationStore.recordDose({doseId:'CO-PAI-BCG'});
    const listener=jest.fn(),unsubscribe=immunizationStore.subscribe(listener);
    try{
      mockCurrentChild='10000000-0000-4000-8000-000000000004';
      expect(mockScopeListener).toBeDefined();mockScopeListener!();
      expect(listener).toHaveBeenCalled();
      expect(immunizationStore.getSummary().doses.some(d=>d.statusCode==='NEEDS_REVIEW')).toBe(false);
    }finally{unsubscribe();}
  });
  it('an older history response cannot erase a newly confirmed declaration',async()=>{
    let resolve!:(value:{data:never[];error:null})=>void;
    mockLoad.mockImplementationOnce(()=>new Promise(r=>{resolve=r;}));
    const loading=immunizationStore.loadForCurrentChild(true);await Promise.resolve();
    expect(mockLoad).toHaveBeenCalled();
    await immunizationStore.recordDose({doseId:'CO-PAI-PENTA-1'});
    resolve({data:[],error:null});await loading;
    expect(immunizationStore.getSummary().doses.find(d=>d.id==='CO-PAI-PENTA-1')?.statusCode).toBe('NEEDS_REVIEW');
  });
});

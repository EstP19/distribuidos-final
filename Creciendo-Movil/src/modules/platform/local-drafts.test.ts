import { CreciendoLocalDrafts, getLocalDrafts, resetLocalDraftsInstance } from './local-drafts';

describe('Versioned Local Draft Storage', () => {
  beforeEach(() => {
    resetLocalDraftsInstance();
  });

  const scope = {
    guardianId: 'g_1',
    careSpaceId: 'cs_1',
    childId: 'c_1',
  };

  test('saves and retrieves versioned draft with metadata', () => {
    const drafts = new CreciendoLocalDrafts();
    const draftData = { text: 'Observed first steps today' };

    const saved = drafts.saveDraft(scope, 'observation', 'draft_1', draftData);

    expect(saved.draftId).toBe('draft_1');
    expect(saved.version).toBe('1.0');
    expect(saved.status).toBe('draft');
    expect(saved.data).toEqual(draftData);

    const retrieved = drafts.getDraft<{ text: string }>(scope, 'observation', 'draft_1');
    expect(retrieved?.data).toEqual(draftData);
  });

  test('respects draft expiration TTL', () => {
    const drafts = new CreciendoLocalDrafts();

    // Expired TTL (negative ms)
    drafts.saveDraft(scope, 'ocr_draft', 'draft_expired', { rawText: 'vaccine card' }, { ttlMs: -1000 });

    const retrieved = drafts.getDraft(scope, 'ocr_draft', 'draft_expired');
    expect(retrieved).toBeNull();
  });

  test('clears child drafts on child switch without leaking to other children', () => {
    const drafts = new CreciendoLocalDrafts();
    const scope2 = { ...scope, childId: 'c_2' };

    drafts.saveDraft(scope, 'notes', 'd1', { text: 'Child 1 note' });
    drafts.saveDraft(scope2, 'notes', 'd2', { text: 'Child 2 note' });

    expect(drafts.activeDraftCount()).toBe(2);

    const deleted = drafts.clearChildDrafts('c_1');
    expect(deleted).toBe(1);

    expect(drafts.getDraft(scope, 'notes', 'd1')).toBeNull();
    expect(drafts.getDraft(scope2, 'notes', 'd2')).not.toBeNull();
  });

  test('requires full scope context when saving draft', () => {
    const drafts = new CreciendoLocalDrafts();
    const invalidScope = { guardianId: '', careSpaceId: 'cs_1', childId: 'c_1' };

    expect(() => drafts.saveDraft(invalidScope, 'notes', 'd1', {})).toThrow(
      'Guardian, Care Space, and Child IDs are required'
    );
  });

  test('provides singleton instance via getLocalDrafts', () => {
    const inst1 = getLocalDrafts();
    const inst2 = getLocalDrafts();
    expect(inst1).toBe(inst2);
  });
});

import {
  ConversationSearchService,
  mergeSearchResults,
  isStaleSearchRequest,
} from './conversation-search';
import { Conversation } from './chat-contracts';

describe('ConversationSearch (CR-13-05)', () => {
  const sample1: Conversation = {
    id: 'c1',
    title: 'Vacunas 6 meses',
    childId: 'child-1',
    careSpaceId: 'cs-1',
    guardianId: 'g-1',
    isPinned: false,
    isArchived: false,
    createdAt: '2026-08-24T10:00:00Z',
    updatedAt: '2026-08-24T10:00:00Z',
  };

  const sample2: Conversation = {
    id: 'c2',
    title: 'Consulta peso y talla',
    childId: 'child-1',
    careSpaceId: 'cs-1',
    guardianId: 'g-1',
    isPinned: true,
    isArchived: false,
    createdAt: '2026-08-24T11:00:00Z',
    updatedAt: '2026-08-24T11:00:00Z',
  };

  test('mergeSearchResults deduplicates and orders pinned first', () => {
    const existing = [sample1];
    const incoming = [sample1, sample2];

    const merged = mergeSearchResults(existing, incoming);
    expect(merged.length).toBe(2);
    expect(merged[0].id).toBe('c2'); // pinned first
    expect(merged[1].id).toBe('c1');
  });

  test('isStaleSearchRequest rejects responses from older search tokens or different childId', () => {
    expect(isStaleSearchRequest({ activeToken: 5, responseToken: 4, activeChildId: 'child-1', responseChildId: 'child-1' })).toBe(true);
    expect(isStaleSearchRequest({ activeToken: 5, responseToken: 5, activeChildId: 'child-1', responseChildId: 'child-2' })).toBe(true);
    expect(isStaleSearchRequest({ activeToken: 5, responseToken: 5, activeChildId: 'child-1', responseChildId: 'child-1' })).toBe(false);
  });

  test('ConversationSearchService creates search queries with token tracking', () => {
    const service = new ConversationSearchService('child-1');
    const req1 = service.createSearchRequest('vacuna');
    expect(req1.query).toBe('vacuna');
    expect(req1.token).toBe(1);

    const req2 = service.createSearchRequest('peso');
    expect(req2.token).toBe(2);
    expect(service.isCurrentToken(req1.token)).toBe(false);
    expect(service.isCurrentToken(req2.token)).toBe(true);
  });
});

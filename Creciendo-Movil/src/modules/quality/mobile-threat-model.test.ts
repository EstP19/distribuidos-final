import { evaluateThreatVector, MOBILE_THREAT_VECTORS } from './mobile-threat-model';

describe('MobileThreatModel (CR-14-01)', () => {
  test('defines comprehensive mobile threat vectors', () => {
    expect(MOBILE_THREAT_VECTORS.length).toBeGreaterThanOrEqual(5);

    const lostDeviceThreat = MOBILE_THREAT_VECTORS.find(
      (t) => t.id === 'LOST_OR_STOLEN_DEVICE'
    );
    expect(lostDeviceThreat).toBeDefined();
    expect(lostDeviceThreat?.mitigationStrategy).toContain('SecureStore');
  });

  test('evaluates threat vector mitigation status correctly', () => {
    const evaluation = evaluateThreatVector('SHOULDER_SURFING');
    expect(evaluation.id).toBe('SHOULDER_SURFING');
    expect(evaluation.isMitigated).toBe(true);
  });
});

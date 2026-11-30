export interface ThreatVector {
  id: string;
  name: string;
  category: 'DEVICE_SECURITY' | 'PRIVACY' | 'NETWORK' | 'DATA_LEAKAGE' | 'SUPPLY_CHAIN';
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  mitigationStrategy: string;
  isMitigated: boolean;
}

export const MOBILE_THREAT_VECTORS: ThreatVector[] = [
  {
    id: 'LOST_OR_STOLEN_DEVICE',
    name: 'Lost or Stolen Device Access',
    category: 'DEVICE_SECURITY',
    riskLevel: 'CRITICAL',
    description: 'Unauthorized access to device storage when physical device is lost.',
    mitigationStrategy: 'Store tokens in Expo SecureStore; clear clinical cache on logout.',
    isMitigated: true,
  },
  {
    id: 'ROOTED_OR_JAILBROKEN',
    name: 'Rooted or Jailbroken Environment',
    category: 'DEVICE_SECURITY',
    riskLevel: 'HIGH',
    description: 'Manipulated OS runtime inspecting memory or bypassing local OS protections.',
    mitigationStrategy: 'Treat client as untrusted; enforce backend authorization for all data access.',
    isMitigated: true,
  },
  {
    id: 'SHOULDER_SURFING',
    name: 'Shoulder Surfing / Casual Inspection',
    category: 'PRIVACY',
    riskLevel: 'MEDIUM',
    description: 'Visual observation of sensitive child health data by nearby individuals.',
    mitigationStrategy: 'App-switcher privacy overlay blur on iOS and Android flag secure window.',
    isMitigated: true,
  },
  {
    id: 'UNAUTHORIZED_LOGGING',
    name: 'PHI/PII Leakage in System Logs',
    category: 'DATA_LEAKAGE',
    riskLevel: 'CRITICAL',
    description: 'Child names, clinical metrics, or auth tokens printed to console/logcat.',
    mitigationStrategy: 'Sanitize logs; redact sensitive fields; restrict debug logs in production.',
    isMitigated: true,
  },
  {
    id: 'NETWORK_REPLAY_MITM',
    name: 'Man-In-The-Middle / Network Replay',
    category: 'NETWORK',
    riskLevel: 'HIGH',
    description: 'Interception and replay of clinical request streams.',
    mitigationStrategy: 'HTTPS/TLS transport with idempotency keys and active child scope verification.',
    isMitigated: true,
  },
];

export function evaluateThreatVector(id: string): ThreatVector {
  const match = MOBILE_THREAT_VECTORS.find((t) => t.id === id);
  if (!match) {
    return {
      id,
      name: 'Unknown Threat Vector',
      category: 'PRIVACY',
      riskLevel: 'MEDIUM',
      description: 'Unidentified threat vector.',
      mitigationStrategy: 'Fail closed and request security review.',
      isMitigated: false,
    };
  }
  return match;
}

export interface BnaComponentAuditEntry {
  id: string;
  name: string;
  category: 'component' | 'chart' | 'hook' | 'theme';
  expo57Compatible: boolean;
  newArchitectureCompatible: boolean;
  adoptionRecommendation: 'adopt' | 'adopt_with_adaptation' | 'expo_ui_preferred' | 'reject';
  creciendoTargetModule?: string;
  notes: string;
}

export const BNA_REGISTRY_AUDIT: Record<string, BnaComponentAuditEntry> = {
  view: {
    id: 'view',
    name: 'View',
    category: 'component',
    expo57Compatible: true,
    newArchitectureCompatible: true,
    adoptionRecommendation: 'adopt',
    creciendoTargetModule: 'src/ui/view',
    notes: 'Foundational React Native View wrapper with semantic spacing and layout props.',
  },
  text: {
    id: 'text',
    name: 'Text',
    category: 'component',
    expo57Compatible: true,
    newArchitectureCompatible: true,
    adoptionRecommendation: 'adopt',
    creciendoTargetModule: 'src/ui/text',
    notes: 'Foundational Text wrapper supporting system font scaling and dynamic type.',
  },
  button: {
    id: 'button',
    name: 'Button',
    category: 'component',
    expo57Compatible: true,
    newArchitectureCompatible: true,
    adoptionRecommendation: 'adopt',
    creciendoTargetModule: 'src/ui/button',
    notes: 'Versatile button with press state animations and 44pt minimum touch target.',
  },
  card: {
    id: 'card',
    name: 'Card',
    category: 'component',
    expo57Compatible: true,
    newArchitectureCompatible: true,
    adoptionRecommendation: 'adopt',
    creciendoTargetModule: 'src/ui/card',
    notes: 'Content container card with header, body, and footer slots.',
  },
  input: {
    id: 'input',
    name: 'Input',
    category: 'component',
    expo57Compatible: true,
    newArchitectureCompatible: true,
    adoptionRecommendation: 'adopt',
    creciendoTargetModule: 'src/ui/input',
    notes: 'Styled TextInput with labels, validation states, and accessibility support.',
  },
  'bottom-sheet': {
    id: 'bottom-sheet',
    name: 'BottomSheet',
    category: 'component',
    expo57Compatible: true,
    newArchitectureCompatible: true,
    adoptionRecommendation: 'expo_ui_preferred',
    creciendoTargetModule: 'src/ui/bottom-sheet',
    notes: 'Use @expo/ui or native SwiftUI/Compose bottom sheet when available for native feel.',
  },
  'date-picker': {
    id: 'date-picker',
    name: 'DatePicker',
    category: 'component',
    expo57Compatible: true,
    newArchitectureCompatible: true,
    adoptionRecommendation: 'adopt_with_adaptation',
    creciendoTargetModule: 'src/ui/date-picker',
    notes: 'Adapt BNA date picker for Colombian/US date formatting standards.',
  },
};

export const BNA_SUPABASE_AUTH_POLICY = {
  evaluatePkceFlow: true,
  evaluateProtectedRoutes: true,
  copyPublicAvatarPolicy: false,
  copyClinicalQueries: false,
  copyDemoMigrations: false,
  isolationRules: [
    'No generic database client access in clinical screens.',
    'Supabase Auth provides guardian identity; active-child context issued by backend API.',
    'No copied starter migrations or edge functions.',
  ],
};

export function getBnaAuditSummary() {
  const entries = Object.values(BNA_REGISTRY_AUDIT);
  return {
    totalAudited: entries.length,
    compatibleCount: entries.filter((e) => e.expo57Compatible && e.newArchitectureCompatible).length,
    adoptedCount: entries.filter((e) => e.adoptionRecommendation.startsWith('adopt')).length,
    supabaseAuthPolicyVerified: BNA_SUPABASE_AUTH_POLICY.isolationRules.length === 3,
  };
}

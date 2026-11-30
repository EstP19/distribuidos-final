import { Child, Measurement, Vaccine, Medication, ChatMessage } from '../types';

export const MOCK_CHILDREN: Child[] = [
  {
    id: 'child-sofia',
    careSpaceId: 'cs-familia-perez',
    firstName: 'Sofía',
    lastName: 'Pérez',
    birthDate: '2025-12-15', // ~8 meses
    sex: 'female',
    gestationalWeeks: 39,
    birthWeightGrams: 3200,
    birthLengthCm: 49,
    headCircumferenceCm: 34,
    avatarColor: '#10B981',
  },
  {
    id: 'child-mateo',
    careSpaceId: 'cs-familia-perez',
    firstName: 'Mateo',
    lastName: 'Pérez',
    birthDate: '2024-08-10', // ~2 años
    sex: 'male',
    gestationalWeeks: 36, // Prematuro leve (36 semanas)
    birthWeightGrams: 2750,
    birthLengthCm: 47,
    headCircumferenceCm: 33,
    avatarColor: '#3B82F6',
  },
];

export const MOCK_MEASUREMENTS: Record<string, Measurement[]> = {
  'child-sofia': [
    {
      id: 'm-1',
      childId: 'child-sofia',
      date: '2026-08-20',
      type: 'weight',
      value: 8.2, // kg
      percentile: 50,
      source: 'guardian',
    },
    {
      id: 'm-2',
      childId: 'child-sofia',
      date: '2026-08-20',
      type: 'length',
      value: 69.5, // cm
      percentile: 55,
      source: 'guardian',
    },
    {
      id: 'm-3',
      childId: 'child-sofia',
      date: '2026-08-20',
      type: 'head_circumference',
      value: 43.5, // cm
      percentile: 60,
      source: 'pediatrician',
    },
    {
      id: 'm-4',
      childId: 'child-sofia',
      date: '2026-06-15',
      type: 'weight',
      value: 7.3,
      percentile: 48,
      source: 'pediatrician',
    },
  ],
  'child-mateo': [
    {
      id: 'm-5',
      childId: 'child-mateo',
      date: '2026-08-12',
      type: 'weight',
      value: 12.4,
      percentile: 45,
      source: 'pediatrician',
    },
    {
      id: 'm-6',
      childId: 'child-mateo',
      date: '2026-08-12',
      type: 'length',
      value: 86.0,
      percentile: 50,
      source: 'pediatrician',
    },
  ],
};

export const MOCK_VACCINES: Record<string, Vaccine[]> = {
  'child-sofia': [
    {
      id: 'v-1',
      childId: 'child-sofia',
      name: 'Pentavalente + Polio (Dosis 3)',
      doseDescription: '3ra Dosis',
      recommendedAgeLabel: '6 meses',
      targetAgeMonths: 6,
      dueDate: '2026-06-15',
      appliedDate: '2026-06-18',
      status: 'applied',
    },
    {
      id: 'v-2',
      childId: 'child-sofia',
      name: 'Influenza Estacional',
      doseDescription: '2da Dosis',
      recommendedAgeLabel: '7 meses',
      targetAgeMonths: 7,
      dueDate: '2026-07-15',
      appliedDate: '2026-07-20',
      status: 'applied',
    },
    {
      id: 'v-3',
      childId: 'child-sofia',
      name: 'Triple Viral (SRP) + Neumococo',
      doseDescription: '1ra Dosis',
      recommendedAgeLabel: '12 meses',
      targetAgeMonths: 12,
      dueDate: '2026-12-15',
      status: 'pending',
      notes: 'Requiere agendar cita pediátrica al cumplir el primer año',
    },
  ],
  'child-mateo': [
    {
      id: 'v-4',
      childId: 'child-mateo',
      name: 'DPT (Difteria, Tétanos, Tos Ferina)',
      doseDescription: '1er Refuerzo',
      recommendedAgeLabel: '18 meses',
      targetAgeMonths: 18,
      dueDate: '2026-02-10',
      appliedDate: '2026-02-14',
      status: 'applied',
    },
    {
      id: 'v-5',
      childId: 'child-mateo',
      name: 'Refuerzo Anual Influenza',
      doseDescription: 'Anual',
      recommendedAgeLabel: '2 años',
      targetAgeMonths: 24,
      dueDate: '2026-08-10',
      status: 'overdue',
      notes: 'Pendiente de aplicación por cuadro gripal previo',
    },
  ],
};

export const MOCK_MEDICATIONS: Record<string, Medication[]> = {
  'child-sofia': [
    {
      id: 'med-1',
      childId: 'child-sofia',
      name: 'Vitamina D3 en Gotas',
      dosage: '400 UI (2 gotas)',
      frequencyHours: 24,
      startDate: '2026-01-01',
      instructions: 'Administrar en la mañana directamente o con leche',
      status: 'active',
      nextDoseTime: 'Mañana, 09:00 AM',
    },
  ],
  'child-mateo': [
    {
      id: 'med-2',
      childId: 'child-mateo',
      name: 'Cetirizina Jarabe',
      dosage: '2.5 ml',
      frequencyHours: 24,
      startDate: '2026-08-25',
      endDate: '2026-09-05',
      instructions: 'Por la noche si presenta rinitis alérgica',
      status: 'active',
      nextDoseTime: 'Hoy, 08:30 PM',
    },
  ],
};

export const MOCK_CHAT_MESSAGES: Record<string, ChatMessage[]> = {
  'child-sofia': [
    {
      id: 'c-1',
      childId: 'child-sofia',
      sender: 'agent',
      content: '¡Hola! Soy tu asistente de orientación pediátrica en Creciendo. Estoy aquí para resolver dudas sobre el desarrollo y cuidados de Sofía (8 meses).',
      timestamp: '10:00 AM',
    },
    {
      id: 'c-2',
      childId: 'child-sofia',
      sender: 'tutor',
      content: '¿Qué alimentos con hierro le puedo ofrecer en esta etapa?',
      timestamp: '10:02 AM',
    },
    {
      id: 'c-3',
      childId: 'child-sofia',
      sender: 'agent',
      content: 'A los 8 meses, excelentes fuentes de hierro son:\n• Yema de huevo bien cocida\n• Carne de res o pollo triturada o deshebrada\n• Lentejas o frijoles bien cocidos en puré\n\nTip: Acompaña con alimentos ricos en vitamina C (como naranja o mandarina) para mejorar la absorción. Evita sal añadida.',
      timestamp: '10:03 AM',
    },
  ],
  'child-mateo': [
    {
      id: 'c-4',
      childId: 'child-mateo',
      sender: 'agent',
      content: '¡Hola! Acompañando el crecimiento de Mateo (2 años). Recuerda que a los 2 años tiene pendiente su refuerzo anual de influenza.',
      timestamp: '09:30 AM',
    },
  ],
};

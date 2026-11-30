import { getPublicConfig } from '../platform/public-config';

export interface FastTicketItem {
  id: string;
  category: 'vaccines' | 'growth' | 'nutrition' | 'development' | 'medication';
  text: string;
  shortLabel: string;
  icon: string;
  systemContext: string;
}

export function isAgentEnabled(childId?: string | null): boolean {
  try {
    const config = getPublicConfig();
    const agentUrl = config.agentTrujilloUrl || process.env.EXPO_PUBLIC_AGENT_TRUJILLO_URL;
    if (!agentUrl || !agentUrl.startsWith('http')) {
      return false;
    }
    // Debe haber un niño seleccionado para el contexto pediátrico del agente
    if (!childId) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Genera 5 fast-tickets dinámicos y rigurosos basados en las capacidades
 * reales del sistema Creciendo y los motores clínicos de Agent Trujillo.
 */
export function getSystemFastTickets(childName: string = 'tu hijo(a)'): FastTicketItem[] {
  const name = childName.trim() || 'tu hijo(a)';

  return [
    {
      id: 'ticket-vaccines',
      category: 'vaccines',
      shortLabel: 'Vacunas',
      icon: 'needle',
      text: `¿Qué vacunas le corresponden a ${name} según su edad y calendario oficial?`,
      systemContext: 'immunization',
    },
    {
      id: 'ticket-growth',
      category: 'growth',
      shortLabel: 'Crecimiento',
      icon: 'chart-line',
      text: `¿Cómo interpretar la curva y percentiles de peso/talla de ${name}?`,
      systemContext: 'anthropometry',
    },
    {
      id: 'ticket-nutrition',
      category: 'nutrition',
      shortLabel: 'Nutrición',
      icon: 'food-apple',
      text: `¿Qué pautas de alimentación y nutrición son adecuadas para ${name}?`,
      systemContext: 'nutrition',
    },
    {
      id: 'ticket-development',
      category: 'development',
      shortLabel: 'Hitos',
      icon: 'human-child',
      text: `¿Qué hitos motores y de lenguaje debería alcanzar ${name} a su edad?`,
      systemContext: 'development',
    },
    {
      id: 'ticket-medication',
      category: 'medication',
      shortLabel: 'Dosis seguras',
      icon: 'pill',
      text: `¿Cómo verificar la dosis pediátrica segura de un medicamento por el peso de ${name}?`,
      systemContext: 'medication',
    },
  ];
}

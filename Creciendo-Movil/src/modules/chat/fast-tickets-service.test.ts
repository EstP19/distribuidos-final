import { getSystemFastTickets, isAgentEnabled } from './fast-tickets-service';

describe('fast-tickets-service', () => {
  test('returns 5 distinct system fast tickets with child name included', () => {
    const tickets = getSystemFastTickets('Valeria');
    expect(tickets).toHaveLength(5);

    const categories = tickets.map((t) => t.category);
    expect(categories).toContain('vaccines');
    expect(categories).toContain('growth');
    expect(categories).toContain('nutrition');
    expect(categories).toContain('development');
    expect(categories).toContain('medication');

    // Comprueba que las preguntas incluyan el nombre del niño
    expect(tickets[0].text).toContain('Valeria');
    expect(tickets[1].text).toContain('Valeria');
  });

  test('isAgentEnabled returns false if childId is missing', () => {
    expect(isAgentEnabled(null)).toBe(false);
    expect(isAgentEnabled(undefined)).toBe(false);
  });
});

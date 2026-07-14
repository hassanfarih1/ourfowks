import { describe, expect, it } from 'vitest';
import { computeCheckinDates } from './checkins';

describe('computeCheckinDates', () => {
  it('calcule les dates de check-in à 30 et 90 jours après la livraison', () => {
    const result = computeCheckinDates('2026-07-14');
    expect(result).toEqual([
      { type: '30j', date_prevue: '2026-08-13' },
      { type: '90j', date_prevue: '2026-10-12' },
    ]);
  });
});

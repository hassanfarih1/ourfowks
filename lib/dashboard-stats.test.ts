import { describe, expect, it } from 'vitest';
import { countLeadsByStatus, conversionRateBySource, upcomingCheckins } from './dashboard-stats';

describe('countLeadsByStatus', () => {
  it('compte les leads par statut en incluant les statuts à zéro', () => {
    const result = countLeadsByStatus([
      { statut: 'Nouveau' },
      { statut: 'Gagné' },
      { statut: 'Gagné' },
      { statut: 'Perdu' },
    ]);
    expect(result).toEqual({
      Nouveau: 1,
      'Qualifié': 0,
      'Devis envoyé': 0,
      'En négociation': 0,
      'Gagné': 2,
      Perdu: 1,
    });
  });
});

describe('conversionRateBySource', () => {
  it('calcule le taux de conversion par source en pourcentage arrondi', () => {
    const result = conversionRateBySource([
      { source: 'LinkedIn', statut: 'Gagné' },
      { source: 'LinkedIn', statut: 'Perdu' },
      { source: 'LinkedIn', statut: 'Nouveau' },
      { source: 'Instagram', statut: 'Gagné' },
    ]);
    expect(result).toEqual({ LinkedIn: 33, Instagram: 100 });
  });
});

describe('upcomingCheckins', () => {
  it("ne garde que les check-ins À faire dans les 7 prochains jours", () => {
    const checkins = [
      { id: '1', date_prevue: '2026-07-18', statut: 'À faire' },
      { id: '2', date_prevue: '2026-07-25', statut: 'À faire' },
      { id: '3', date_prevue: '2026-07-15', statut: 'Fait' },
    ];
    const result = upcomingCheckins(checkins, new Date('2026-07-14T00:00:00Z'));
    expect(result).toEqual([checkins[0]]);
  });
});

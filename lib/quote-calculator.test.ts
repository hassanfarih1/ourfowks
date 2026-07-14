import { describe, expect, it } from 'vitest';
import { calculateQuote } from './quote-calculator';

describe('calculateQuote', () => {
  it('calcule un site vitrine simple pour une PME locale sans add-on', () => {
    const result = calculateQuote({
      service: 'Site vitrine',
      complexite: 'Simple',
      profil: 'PME locale',
      nbEtablissements: null,
      addons: [],
    });
    expect(result).toEqual({ prixUniqueEstime: 2500, recurrentMensuelEstime: 250 });
  });

  it('calcule un e-commerce complexe pour une chaîne de 3 établissements avec add-ons', () => {
    const result = calculateQuote({
      service: 'E-commerce',
      complexite: 'Complexe',
      profil: 'Chaîne multi-établissements',
      nbEtablissements: 3,
      addons: ['Langue supplémentaire', 'Délai accéléré'],
    });
    expect(result).toEqual({ prixUniqueEstime: 33905, recurrentMensuelEstime: 1890 });
  });

  it('calcule un SEO avancé pour un profil international sans prix de base unique', () => {
    const result = calculateQuote({
      service: 'SEO avancé',
      complexite: 'Moyen',
      profil: 'International',
      nbEtablissements: null,
      addons: ['Formation back-office'],
    });
    expect(result).toEqual({ prixUniqueEstime: 200, recurrentMensuelEstime: 800 });
  });
});

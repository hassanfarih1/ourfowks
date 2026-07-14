import type { Complexite, Profil, QuoteService } from './types';

export const SERVICE_BASE: Record<QuoteService, { unique: number; recurrent: number }> = {
  'Site vitrine': { unique: 2500, recurrent: 250 },
  'E-commerce': { unique: 4500, recurrent: 450 },
  'SEO avancé': { unique: 0, recurrent: 800 },
};

export const COMPLEXITE_MULTIPLIER: Record<Complexite, number> = {
  Simple: 1.0,
  Moyen: 1.3,
  Complexe: 1.7,
};

export const ADDON_PRICES = {
  'Langue supplémentaire': 650,
  'Rédaction de contenu': 450,
  'Formation back-office': 200,
} as const;

export type FixedAddon = keyof typeof ADDON_PRICES;
export type Addon = FixedAddon | 'Délai accéléré';

export interface QuoteInput {
  service: QuoteService;
  complexite: Complexite;
  profil: Profil;
  nbEtablissements: number | null;
  addons: Addon[];
}

export interface QuoteResult {
  prixUniqueEstime: number;
  recurrentMensuelEstime: number;
}

function profilMultiplierUnique(profil: Profil, nbEtablissements: number | null): number {
  switch (profil) {
    case 'Chaîne multi-établissements':
      return 1.4 * (nbEtablissements ?? 1);
    case 'International':
    case 'Secteur réglementé':
      return 1.2;
    case 'PME locale':
      return 1.0;
  }
}

function profilMultiplierRecurrent(profil: Profil, nbEtablissements: number | null): number {
  return profil === 'Chaîne multi-établissements' ? 1.4 * (nbEtablissements ?? 1) : 1.0;
}

export function calculateQuote(input: QuoteInput): QuoteResult {
  const base = SERVICE_BASE[input.service];
  const multComplexite = COMPLEXITE_MULTIPLIER[input.complexite];
  const multProfilUnique = profilMultiplierUnique(input.profil, input.nbEtablissements);
  const multProfilRecurrent = profilMultiplierRecurrent(input.profil, input.nbEtablissements);

  const prixMultiplie = base.unique * multComplexite * multProfilUnique;

  const addonsTotal = input.addons.reduce((sum, addon) => {
    if (addon === 'Délai accéléré') {
      return sum + base.unique * 0.25;
    }
    return sum + ADDON_PRICES[addon];
  }, 0);

  return {
    prixUniqueEstime: Math.round(prixMultiplie + addonsTotal),
    recurrentMensuelEstime: Math.round(base.recurrent * multProfilRecurrent),
  };
}

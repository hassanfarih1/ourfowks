export const SECTEURS = ['Clinique', 'Immobilier', 'Retail multi-points de vente', 'E-commerce', 'Centre de formation', 'B2B', 'Autre'] as const;
export type Secteur = (typeof SECTEURS)[number];

export const SOURCES = ['LinkedIn', 'Instagram', 'Facebook', 'Upwork-Fiverr', 'Partenaire', 'Recommandation client'] as const;
export type Source = (typeof SOURCES)[number];

export const LEAD_STATUTS = ['Nouveau', 'Qualifié', 'Devis envoyé', 'En négociation', 'Gagné', 'Perdu'] as const;
export type LeadStatut = (typeof LEAD_STATUTS)[number];

export const SERVICES = ['Site vitrine', 'E-commerce', 'SEO', 'Autre'] as const;
export type ServiceType = (typeof SERVICES)[number];

export const CLIENT_STATUTS = ['Actif', 'Inactif'] as const;
export type ClientStatut = (typeof CLIENT_STATUTS)[number];

export const CHECKIN_TYPES = ['30j', '90j'] as const;
export type CheckinType = (typeof CHECKIN_TYPES)[number];

export const CHECKIN_STATUTS = ['À faire', 'Fait'] as const;
export type CheckinStatut = (typeof CHECKIN_STATUTS)[number];

export const QUOTE_SERVICES = ['Site vitrine', 'E-commerce', 'SEO avancé'] as const;
export type QuoteService = (typeof QUOTE_SERVICES)[number];

export const COMPLEXITES = ['Simple', 'Moyen', 'Complexe'] as const;
export type Complexite = (typeof COMPLEXITES)[number];

export const PROFILS = ['PME locale', 'Chaîne multi-établissements', 'International', 'Secteur réglementé'] as const;
export type Profil = (typeof PROFILS)[number];

export interface Lead {
  id: string;
  nom: string;
  entreprise: string;
  secteur: Secteur;
  source: Source;
  date_premier_contact: string;
  statut: LeadStatut;
  service_demande: ServiceType;
  budget_estime: number | null;
  notes: string | null;
  date_prochain_suivi: string | null;
  partenaire_referent: string | null;
  created_at: string;
  updated_at: string;
}

export interface Client {
  id: string;
  lead_id: string | null;
  nom: string;
  entreprise: string;
  montant_total_facture: number;
  acompte_paye: boolean;
  acompte_montant: number | null;
  date_livraison: string | null;
  statut_relation: ClientStatut;
  source_origine: Source;
  partenaire_referent: string | null;
  created_at: string;
}

export interface ClientService {
  id: string;
  client_id: string;
  service: ServiceType;
}

export interface ClientCheckin {
  id: string;
  client_id: string;
  type: CheckinType;
  date_prevue: string;
  statut: CheckinStatut;
  date_fait: string | null;
}

export interface Quote {
  id: string;
  lead_id: string | null;
  type_service: QuoteService;
  complexite: Complexite;
  profil_client: Profil;
  nb_etablissements: number | null;
  addons: string[];
  prix_unique_estime: number;
  recurrent_mensuel_estime: number;
  created_at: string;
}

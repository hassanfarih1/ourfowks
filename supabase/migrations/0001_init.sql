create type secteur_enum as enum ('Clinique','Immobilier','Retail multi-points de vente','E-commerce','Centre de formation','B2B','Autre');
create type source_enum as enum ('LinkedIn','Instagram','Facebook','Upwork-Fiverr','Partenaire','Recommandation client');
create type lead_statut_enum as enum ('Nouveau','Qualifié','Devis envoyé','En négociation','Gagné','Perdu');
create type service_enum as enum ('Site vitrine','E-commerce','SEO','Autre');
create type client_statut_enum as enum ('Actif','Inactif');
create type checkin_type_enum as enum ('30j','90j');
create type checkin_statut_enum as enum ('À faire','Fait');
create type quote_service_enum as enum ('Site vitrine','E-commerce','SEO avancé');
create type complexite_enum as enum ('Simple','Moyen','Complexe');
create type profil_enum as enum ('PME locale','Chaîne multi-établissements','International','Secteur réglementé');

create table leads (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  entreprise text not null,
  secteur secteur_enum not null,
  source source_enum not null,
  date_premier_contact date not null,
  statut lead_statut_enum not null default 'Nouveau',
  service_demande service_enum not null,
  budget_estime numeric,
  notes text,
  date_prochain_suivi date,
  partenaire_referent text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table clients (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references leads(id) unique,
  nom text not null,
  entreprise text not null,
  montant_total_facture numeric not null default 0,
  acompte_paye boolean not null default false,
  acompte_montant numeric,
  date_livraison date,
  statut_relation client_statut_enum not null default 'Actif',
  source_origine source_enum not null,
  partenaire_referent text,
  created_at timestamptz not null default now()
);

create table client_services (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references clients(id) on delete cascade,
  service service_enum not null
);

create table client_checkins (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references clients(id) on delete cascade,
  type checkin_type_enum not null,
  date_prevue date not null,
  statut checkin_statut_enum not null default 'À faire',
  date_fait date
);

create table quotes (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid references leads(id),
  type_service quote_service_enum not null,
  complexite complexite_enum not null,
  profil_client profil_enum not null,
  nb_etablissements integer,
  addons jsonb not null default '[]'::jsonb,
  prix_unique_estime numeric not null,
  recurrent_mensuel_estime numeric not null,
  created_at timestamptz not null default now()
);

alter table leads enable row level security;
alter table clients enable row level security;
alter table client_services enable row level security;
alter table client_checkins enable row level security;
alter table quotes enable row level security;

create policy "authenticated full access" on leads for all to authenticated using (true) with check (true);
create policy "authenticated full access" on clients for all to authenticated using (true) with check (true);
create policy "authenticated full access" on client_services for all to authenticated using (true) with check (true);
create policy "authenticated full access" on client_checkins for all to authenticated using (true) with check (true);
create policy "authenticated full access" on quotes for all to authenticated using (true) with check (true);

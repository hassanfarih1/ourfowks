# VKLAR CRM & Calculateur de devis — Plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a single Next.js app with two internal modules — a Leads/Clients CRM and a quote (devis) calculator — for VKLAR's 2-person team, deployed on Vercel with Supabase as the backend.

**Architecture:** Next.js 14 App Router (TypeScript) using Server Components and Server Actions for all data access — no separate REST/API layer. Supabase provides Postgres storage and email/password authentication (2 manually-created accounts). Pure calculation logic (quote pricing, check-in date math, dashboard aggregation) lives in dependency-free `lib/*.ts` modules covered by Vitest unit tests; everything else is verified manually through the running app, per the spec's explicit exclusion of heavy test automation for a 2-user internal tool.

**Tech Stack:** Next.js 14.2.x, React 18.3.x, TypeScript 5.5.x, Tailwind CSS 3.4.x, @supabase/supabase-js 2.45.x, @supabase/ssr 0.5.x, Vitest 1.6.x. Deployed on Vercel, backed by a Supabase (Postgres) free-tier project.

## Global Constraints

- Interface entièrement en français (labels, boutons, messages) — aucune chaîne en anglais visible à l'utilisateur.
- Thème sombre fixe uniquement : fond `#00080E`, accent `#265D83`, texte `#D3E4F0`. Pas de mode clair.
- Devise : DH uniquement, pas de multi-devise.
- Pas de gestion de rôles/permissions différenciées entre les 2 utilisateurs.
- Pas d'emailing automatique — les rappels sont uniquement visuels sur le dashboard.
- Pas d'import/export CSV, pas de facturation PDF réelle en v1.
- Le calculateur de devis affiche toujours la mention "Estimation — devis final sous 48h".
- Formule de prix exacte (voir spec `docs/superpowers/specs/2026-07-14-vklar-crm-devis-design.md`) :
  - Bases : Site vitrine 2500 DH + 250 DH/mois · E-commerce 4500 DH + 450 DH/mois · SEO avancé 0 DH + 800 DH/mois
  - Complexité : Simple ×1,0 · Moyen ×1,3 · Complexe ×1,7
  - Profil (prix unique) : PME locale ×1,0 · Chaîne multi-établissements ×1,4×nb_établissements · International ×1,2 · Secteur réglementé ×1,2
  - Profil (récurrent) : seul le profil Chaîne multiplie (×1,4×nb_établissements) ; tous les autres profils laissent le récurrent inchangé (×1)
  - Add-ons : Langue supplémentaire +650 DH · Rédaction de contenu +450 DH · Formation back-office +200 DH · Délai accéléré +25% du prix de base brut du service
- Check-ins client : deux lignes distinctes (30j et 90j après `date_livraison`), chacune avec son propre statut À faire/Fait.

---

## Task 1: Scaffolding du projet Next.js

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.mjs`
- Create: `tailwind.config.ts`
- Create: `postcss.config.js`
- Create: `app/globals.css`
- Create: `app/layout.tsx`
- Create: `app/page.tsx`
- Create: `.gitignore`
- Create: `vitest.config.ts`

**Interfaces:**
- Consumes: rien (premier task)
- Produces: projet Next.js exécutable via `npm run dev`, classes Tailwind `bg-vklar-bg`, `text-vklar-text`, `bg-vklar-accent`, `text-vklar-accent`, `border-vklar-accent` disponibles partout, commande `npm test` pour Vitest

- [ ] **Step 1: Initialiser package.json et installer les dépendances**

```bash
npm init -y
npm install next@14.2.5 react@18.3.1 react-dom@18.3.1 @supabase/supabase-js@2.45.4 @supabase/ssr@0.5.1
npm install -D typescript@5.5.4 @types/node@20.14.15 @types/react@18.3.3 @types/react-dom@18.3.0 tailwindcss@3.4.7 postcss@8.4.40 autoprefixer@10.4.19 eslint@8.57.0 eslint-config-next@14.2.5 vitest@1.6.0
```

- [ ] **Step 2: Créer tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 3: Créer next.config.mjs**

```js
/** @type {import('next').NextConfig} */
const nextConfig = {};

export default nextConfig;
```

- [ ] **Step 4: Créer tailwind.config.ts avec les couleurs VKLAR**

```ts
import type { Config } from 'tailwindcss';

export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        vklar: {
          bg: '#00080E',
          accent: '#265D83',
          text: '#D3E4F0',
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
```

- [ ] **Step 5: Créer postcss.config.js**

```js
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

- [ ] **Step 6: Créer app/globals.css**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  background-color: #00080E;
  color: #D3E4F0;
}
```

- [ ] **Step 7: Créer app/layout.tsx**

```tsx
import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'VKLAR — Outil interne',
  description: 'CRM leads/clients et calculateur de devis VKLAR',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 8: Créer app/page.tsx (placeholder, remplacé au Task 12)**

```tsx
export default function Home() {
  return <main className="p-6 text-vklar-text">VKLAR — en construction</main>;
}
```

- [ ] **Step 9: Créer .gitignore**

```
node_modules
.next
.env.local
.env*.local
```

- [ ] **Step 10: Créer vitest.config.ts**

```ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['lib/**/*.test.ts'],
  },
});
```

- [ ] **Step 11: Ajouter les scripts npm**

Éditer `package.json`, remplacer le champ `"scripts"` généré par `npm init -y` par :

```json
"scripts": {
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "next lint",
  "test": "vitest run"
}
```

- [ ] **Step 12: Vérifier que le serveur démarre**

Run: `npm run dev`
Ouvrir http://localhost:3000 dans un navigateur — la page doit afficher "VKLAR — en construction" sur fond `#00080E`. Arrêter le serveur (Ctrl+C).

- [ ] **Step 13: Commit**

```bash
git add package.json package-lock.json tsconfig.json next.config.mjs tailwind.config.ts postcss.config.js app .gitignore vitest.config.ts
git commit -m "Scaffold Next.js app with Tailwind and VKLAR theme tokens"
```

---

## Task 2: Schéma Supabase, clients Supabase et types partagés

**Files:**
- Create: `supabase/migrations/0001_init.sql`
- Create: `lib/types.ts`
- Create: `lib/supabase/server.ts`
- Create: `lib/supabase/client.ts`
- Create: `.env.local.example`

**Interfaces:**
- Consumes: rien
- Produces: `createClient()` (async, Server Components/Actions) depuis `@/lib/supabase/server`, `createClient()` (sync, composants client) depuis `@/lib/supabase/client`, tous les types/enums (`Lead`, `Client`, `ClientService`, `ClientCheckin`, `Quote`, `SECTEURS`, `SOURCES`, `LEAD_STATUTS`, `SERVICES`, `CLIENT_STATUTS`, `CHECKIN_TYPES`, `CHECKIN_STATUTS`, `QUOTE_SERVICES`, `COMPLEXITES`, `PROFILS`) depuis `@/lib/types`

- [ ] **Step 1: Écrire la migration SQL**

Create `supabase/migrations/0001_init.sql`:

```sql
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
```

- [ ] **Step 2: Créer lib/types.ts**

```ts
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
```

- [ ] **Step 3: Créer lib/supabase/server.ts**

```ts
import { cookies } from 'next/headers';
import { createServerClient } from '@supabase/ssr';

export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
          } catch {
            // Appelé depuis un Server Component sans cookie store mutable — sans danger, le middleware rafraîchit la session.
          }
        },
      },
    }
  );
}
```

- [ ] **Step 4: Créer lib/supabase/client.ts**

```ts
import { createBrowserClient } from '@supabase/ssr';

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
```

- [ ] **Step 5: Créer .env.local.example**

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxxxx
```

- [ ] **Step 6: Action manuelle requise — provisionner Supabase**

Ceci nécessite un compte de l'utilisateur, non automatisable :
1. Créer un projet gratuit sur https://supabase.com
2. Dans le SQL Editor du projet, coller et exécuter le contenu de `supabase/migrations/0001_init.sql`
3. Dans Project Settings > API, copier `Project URL` et la clé `anon public`
4. Copier `.env.local.example` vers `.env.local` et renseigner les deux valeurs
5. Dans Authentication > Users, créer 2 utilisateurs (email + mot de passe) pour les 2 membres de l'équipe

- [ ] **Step 7: Vérifier la connexion**

Run: `npm run dev`
La page d'accueil doit toujours s'afficher sans erreur de compilation liée aux imports Supabase (aucune page ne les utilise encore, donc aucune requête n'est faite — l'objectif est juste de vérifier l'absence d'erreur TypeScript/build). Arrêter le serveur.

- [ ] **Step 8: Commit**

```bash
git add supabase lib/types.ts lib/supabase .env.local.example
git commit -m "Add Supabase schema, RLS policies, and typed client helpers"
```

---

## Task 3: Authentification (middleware, login, logout, layout protégé)

**Files:**
- Create: `middleware.ts`
- Create: `app/login/page.tsx`
- Create: `app/login/actions.ts`
- Create: `components/Nav.tsx`
- Create: `app/(app)/layout.tsx`

**Interfaces:**
- Consumes: `createClient()` depuis `@/lib/supabase/server` (Task 2)
- Produces: `login(formData: FormData)` et `logout()` server actions exportées depuis `@/app/login/actions`, toutes les pages sous `app/(app)/*` protégées automatiquement par le middleware

- [ ] **Step 1: Créer middleware.ts**

```ts
import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();

  if (!user && request.nextUrl.pathname !== '/login') {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    return NextResponse.redirect(url);
  }

  if (user && request.nextUrl.pathname === '/login') {
    const url = request.nextUrl.clone();
    url.pathname = '/dashboard';
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
```

- [ ] **Step 2: Créer app/login/actions.ts**

```ts
'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export async function login(formData: FormData) {
  const email = String(formData.get('email'));
  const password = String(formData.get('password'));

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    redirect(`/login?error=${encodeURIComponent('Identifiants invalides')}`);
  }

  redirect('/dashboard');
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/login');
}
```

- [ ] **Step 3: Créer app/login/page.tsx**

```tsx
import { login } from './actions';

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center bg-vklar-bg">
      <form action={login} className="w-full max-w-sm rounded-lg border border-vklar-accent/30 bg-vklar-bg p-8">
        <h1 className="mb-6 text-xl font-semibold text-vklar-text">VKLAR — Connexion</h1>
        {error && <p className="mb-4 rounded bg-red-950 p-2 text-sm text-red-300">{error}</p>}
        <label className="mb-1 block text-sm text-vklar-text/80">Email</label>
        <input name="email" type="email" required className="mb-4 w-full rounded border border-vklar-accent/40 bg-transparent p-2 text-vklar-text" />
        <label className="mb-1 block text-sm text-vklar-text/80">Mot de passe</label>
        <input name="password" type="password" required className="mb-6 w-full rounded border border-vklar-accent/40 bg-transparent p-2 text-vklar-text" />
        <button type="submit" className="w-full rounded bg-vklar-accent p-2 font-medium text-vklar-text hover:opacity-90">
          Se connecter
        </button>
      </form>
    </div>
  );
}
```

- [ ] **Step 4: Créer components/Nav.tsx**

```tsx
import Link from 'next/link';
import { logout } from '@/app/login/actions';

export function Nav() {
  return (
    <nav className="flex items-center justify-between border-b border-vklar-accent/30 bg-vklar-bg px-6 py-4">
      <div className="flex gap-6">
        <Link href="/dashboard" className="text-vklar-text hover:text-vklar-accent">Dashboard</Link>
        <Link href="/leads" className="text-vklar-text hover:text-vklar-accent">Leads</Link>
        <Link href="/clients" className="text-vklar-text hover:text-vklar-accent">Clients</Link>
        <Link href="/devis" className="text-vklar-text hover:text-vklar-accent">Devis</Link>
      </div>
      <form action={logout}>
        <button type="submit" className="text-sm text-vklar-text/70 hover:text-vklar-accent">Déconnexion</button>
      </form>
    </nav>
  );
}
```

- [ ] **Step 5: Créer app/(app)/layout.tsx**

```tsx
import { Nav } from '@/components/Nav';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-vklar-bg text-vklar-text">
      <Nav />
      <main className="p-6">{children}</main>
    </div>
  );
}
```

- [ ] **Step 6: Vérification manuelle**

Run: `npm run dev`
1. Ouvrir http://localhost:3000/leads — doit rediriger vers `/login` (aucune page `/leads` n'existe encore mais le middleware doit quand même rediriger vers login puisqu'aucun utilisateur n'est connecté).
2. Sur `/login`, se connecter avec l'un des 2 comptes créés au Task 2 — doit rediriger vers `/dashboard` (404 normal, la page n'existe pas encore, mais l'URL doit être `/dashboard` et non `/login`).
3. Retourner sur `/login` alors que connecté — doit rediriger automatiquement vers `/dashboard`.
4. Arrêter le serveur.

- [ ] **Step 7: Commit**

```bash
git add middleware.ts app/login components/Nav.tsx "app/(app)/layout.tsx"
git commit -m "Add Supabase-backed authentication with protected route group"
```

---

## Task 4: Calculateur de devis — logique pure (TDD)

**Files:**
- Create: `lib/quote-calculator.ts`
- Test: `lib/quote-calculator.test.ts`

**Interfaces:**
- Consumes: types `Complexite`, `Profil`, `QuoteService` depuis `@/lib/types` (Task 2)
- Produces: `calculateQuote(input: QuoteInput): QuoteResult`, `SERVICE_BASE`, `COMPLEXITE_MULTIPLIER`, `ADDON_PRICES`, types `Addon`, `QuoteInput`, `QuoteResult` — utilisés par Task 11

- [ ] **Step 1: Écrire les tests (doivent échouer, le module n'existe pas encore)**

Create `lib/quote-calculator.test.ts`:

```ts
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
```

- [ ] **Step 2: Lancer les tests et confirmer l'échec**

Run: `npx vitest run lib/quote-calculator.test.ts`
Expected: FAIL — `Cannot find module './quote-calculator'`

- [ ] **Step 3: Implémenter lib/quote-calculator.ts**

```ts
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
```

- [ ] **Step 4: Lancer les tests et confirmer le succès**

Run: `npx vitest run lib/quote-calculator.test.ts`
Expected: PASS (3 tests)

- [ ] **Step 5: Commit**

```bash
git add lib/quote-calculator.ts lib/quote-calculator.test.ts
git commit -m "Add quote calculator pure logic with unit tests"
```

---

## Task 5: Check-ins client — logique pure (TDD)

**Files:**
- Create: `lib/checkins.ts`
- Test: `lib/checkins.test.ts`

**Interfaces:**
- Consumes: rien
- Produces: `computeCheckinDates(dateLivraison: string): { type: '30j' | '90j'; date_prevue: string }[]` — utilisé par Task 8 et Task 9

- [ ] **Step 1: Écrire le test (doit échouer)**

Create `lib/checkins.test.ts`:

```ts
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
```

- [ ] **Step 2: Lancer le test et confirmer l'échec**

Run: `npx vitest run lib/checkins.test.ts`
Expected: FAIL — `Cannot find module './checkins'`

- [ ] **Step 3: Implémenter lib/checkins.ts**

```ts
export interface CheckinDate {
  type: '30j' | '90j';
  date_prevue: string;
}

export function computeCheckinDates(dateLivraison: string): CheckinDate[] {
  const base = new Date(`${dateLivraison}T00:00:00Z`);

  const addDays = (days: number) => {
    const d = new Date(base);
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
  };

  return [
    { type: '30j', date_prevue: addDays(30) },
    { type: '90j', date_prevue: addDays(90) },
  ];
}
```

- [ ] **Step 4: Lancer le test et confirmer le succès**

Run: `npx vitest run lib/checkins.test.ts`
Expected: PASS (1 test)

- [ ] **Step 5: Commit**

```bash
git add lib/checkins.ts lib/checkins.test.ts
git commit -m "Add check-in date calculation pure logic with unit test"
```

---

## Task 6: Statistiques dashboard — logique pure (TDD)

**Files:**
- Create: `lib/dashboard-stats.ts`
- Test: `lib/dashboard-stats.test.ts`

**Interfaces:**
- Consumes: `LEAD_STATUTS`, `LeadStatut`, `Source` depuis `@/lib/types` (Task 2)
- Produces: `countLeadsByStatus`, `conversionRateBySource`, `upcomingCheckins` — utilisés par Task 10

- [ ] **Step 1: Écrire les tests (doivent échouer)**

Create `lib/dashboard-stats.test.ts`:

```ts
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
```

- [ ] **Step 2: Lancer les tests et confirmer l'échec**

Run: `npx vitest run lib/dashboard-stats.test.ts`
Expected: FAIL — `Cannot find module './dashboard-stats'`

- [ ] **Step 3: Implémenter lib/dashboard-stats.ts**

```ts
import { LEAD_STATUTS, type LeadStatut, type Source } from './types';

export function countLeadsByStatus(leads: { statut: LeadStatut }[]): Record<LeadStatut, number> {
  const counts = Object.fromEntries(LEAD_STATUTS.map((s) => [s, 0])) as Record<LeadStatut, number>;
  for (const lead of leads) counts[lead.statut] += 1;
  return counts;
}

export function conversionRateBySource(leads: { source: Source; statut: LeadStatut }[]): Record<string, number> {
  const totals: Record<string, number> = {};
  const won: Record<string, number> = {};

  for (const lead of leads) {
    totals[lead.source] = (totals[lead.source] ?? 0) + 1;
    if (lead.statut === 'Gagné') won[lead.source] = (won[lead.source] ?? 0) + 1;
  }

  const rates: Record<string, number> = {};
  for (const source of Object.keys(totals)) {
    rates[source] = Math.round(((won[source] ?? 0) / totals[source]) * 100);
  }
  return rates;
}

export function upcomingCheckins<T extends { date_prevue: string; statut: string }>(
  checkins: T[],
  today: Date,
  withinDays = 7
): T[] {
  const start = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + withinDays);

  return checkins.filter((c) => {
    if (c.statut !== 'À faire') return false;
    const d = new Date(`${c.date_prevue}T00:00:00Z`);
    return d >= start && d <= end;
  });
}
```

- [ ] **Step 4: Lancer les tests et confirmer le succès**

Run: `npx vitest run lib/dashboard-stats.test.ts`
Expected: PASS (3 tests)

- [ ] **Step 5: Commit**

```bash
git add lib/dashboard-stats.ts lib/dashboard-stats.test.ts
git commit -m "Add dashboard aggregation pure logic with unit tests"
```

---

## Task 7: Leads — liste, création, édition

**Files:**
- Create: `components/StatusBadge.tsx`
- Create: `components/LeadForm.tsx`
- Create: `app/(app)/leads/page.tsx`
- Create: `app/(app)/leads/actions.ts`
- Create: `app/(app)/leads/new/page.tsx`
- Create: `app/(app)/leads/[id]/page.tsx`

**Interfaces:**
- Consumes: `createClient()` depuis `@/lib/supabase/server` (Task 2), types/enums depuis `@/lib/types` (Task 2)
- Produces: `createLead(formData)`, `updateLead(leadId, formData)` server actions depuis `@/app/(app)/leads/actions` — `updateLead` est réutilisé par Task 8 et sa signature `(leadId: string, formData: FormData)` ne doit pas changer

- [ ] **Step 1: Créer components/StatusBadge.tsx**

```tsx
import type { LeadStatut } from '@/lib/types';

const COLORS: Record<LeadStatut, string> = {
  Nouveau: 'bg-vklar-accent/20 text-vklar-text',
  'Qualifié': 'bg-vklar-accent/40 text-vklar-text',
  'Devis envoyé': 'bg-amber-900/50 text-amber-200',
  'En négociation': 'bg-amber-700/50 text-amber-100',
  'Gagné': 'bg-emerald-900/60 text-emerald-300',
  Perdu: 'bg-red-950/60 text-red-300',
};

export function StatusBadge({ statut }: { statut: LeadStatut }) {
  return <span className={`rounded px-2 py-1 text-xs font-medium ${COLORS[statut]}`}>{statut}</span>;
}
```

- [ ] **Step 2: Créer components/LeadForm.tsx**

```tsx
'use client';

import type { Lead } from '@/lib/types';
import { SECTEURS, SOURCES, LEAD_STATUTS, SERVICES } from '@/lib/types';

interface LeadFormProps {
  action: (formData: FormData) => void;
  initial?: Lead;
}

export function LeadForm({ action, initial }: LeadFormProps) {
  return (
    <form action={action} className="grid max-w-2xl gap-4">
      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Nom</label>
        <input name="nom" defaultValue={initial?.nom} required className="w-full rounded border border-vklar-accent/40 bg-transparent p-2 text-vklar-text" />
      </div>
      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Entreprise</label>
        <input name="entreprise" defaultValue={initial?.entreprise} required className="w-full rounded border border-vklar-accent/40 bg-transparent p-2 text-vklar-text" />
      </div>
      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Secteur</label>
        <select name="secteur" defaultValue={initial?.secteur ?? SECTEURS[0]} className="w-full rounded border border-vklar-accent/40 bg-vklar-bg p-2 text-vklar-text">
          {SECTEURS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Source</label>
        <select name="source" defaultValue={initial?.source ?? SOURCES[0]} className="w-full rounded border border-vklar-accent/40 bg-vklar-bg p-2 text-vklar-text">
          {SOURCES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Date de premier contact</label>
        <input type="date" name="date_premier_contact" defaultValue={initial?.date_premier_contact ?? ''} required className="w-full rounded border border-vklar-accent/40 bg-transparent p-2 text-vklar-text" />
      </div>
      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Statut</label>
        <select name="statut" defaultValue={initial?.statut ?? LEAD_STATUTS[0]} className="w-full rounded border border-vklar-accent/40 bg-vklar-bg p-2 text-vklar-text">
          {LEAD_STATUTS.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Service demandé</label>
        <select name="service_demande" defaultValue={initial?.service_demande ?? SERVICES[0]} className="w-full rounded border border-vklar-accent/40 bg-vklar-bg p-2 text-vklar-text">
          {SERVICES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Budget estimé (DH)</label>
        <input type="number" name="budget_estime" defaultValue={initial?.budget_estime ?? ''} className="w-full rounded border border-vklar-accent/40 bg-transparent p-2 text-vklar-text" />
      </div>
      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Notes</label>
        <textarea name="notes" defaultValue={initial?.notes ?? ''} rows={4} className="w-full rounded border border-vklar-accent/40 bg-transparent p-2 text-vklar-text" />
      </div>
      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Date du prochain suivi</label>
        <input type="date" name="date_prochain_suivi" defaultValue={initial?.date_prochain_suivi ?? ''} className="w-full rounded border border-vklar-accent/40 bg-transparent p-2 text-vklar-text" />
      </div>
      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Partenaire référent (optionnel)</label>
        <input name="partenaire_referent" defaultValue={initial?.partenaire_referent ?? ''} className="w-full rounded border border-vklar-accent/40 bg-transparent p-2 text-vklar-text" />
      </div>
      <button type="submit" className="mt-2 w-fit rounded bg-vklar-accent px-4 py-2 font-medium text-vklar-text hover:opacity-90">
        Enregistrer
      </button>
    </form>
  );
}
```

- [ ] **Step 3: Créer app/(app)/leads/actions.ts**

```ts
'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

function leadFieldsFromForm(formData: FormData) {
  const budget = formData.get('budget_estime');
  const suivi = formData.get('date_prochain_suivi');
  const partenaire = formData.get('partenaire_referent');

  return {
    nom: String(formData.get('nom')),
    entreprise: String(formData.get('entreprise')),
    secteur: String(formData.get('secteur')),
    source: String(formData.get('source')),
    date_premier_contact: String(formData.get('date_premier_contact')),
    statut: String(formData.get('statut')),
    service_demande: String(formData.get('service_demande')),
    budget_estime: budget ? Number(budget) : null,
    notes: String(formData.get('notes') || ''),
    date_prochain_suivi: suivi ? String(suivi) : null,
    partenaire_referent: partenaire ? String(partenaire) : null,
  };
}

export async function createLead(formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from('leads').insert(leadFieldsFromForm(formData));
  if (error) throw new Error(error.message);
  revalidatePath('/leads');
  redirect('/leads');
}

export async function updateLead(leadId: string, formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase
    .from('leads')
    .update({ ...leadFieldsFromForm(formData), updated_at: new Date().toISOString() })
    .eq('id', leadId);
  if (error) throw new Error(error.message);
  revalidatePath('/leads');
  revalidatePath(`/leads/${leadId}`);
  redirect(`/leads/${leadId}`);
}
```

- [ ] **Step 4: Créer app/(app)/leads/page.tsx**

```tsx
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { StatusBadge } from '@/components/StatusBadge';
import type { Lead } from '@/lib/types';

export default async function LeadsPage() {
  const supabase = await createClient();
  const { data: leads } = await supabase
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false })
    .returns<Lead[]>();

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold">Leads</h1>
        <Link href="/leads/new" className="rounded bg-vklar-accent px-4 py-2 text-sm font-medium hover:opacity-90">
          Nouveau lead
        </Link>
      </div>
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-vklar-accent/30 text-left text-vklar-text/70">
            <th className="py-2">Nom</th>
            <th className="py-2">Entreprise</th>
            <th className="py-2">Secteur</th>
            <th className="py-2">Source</th>
            <th className="py-2">Statut</th>
            <th className="py-2">Prochain suivi</th>
          </tr>
        </thead>
        <tbody>
          {(leads ?? []).map((lead) => (
            <tr key={lead.id} className="border-b border-vklar-accent/10 hover:bg-vklar-accent/10">
              <td className="py-2">
                <Link href={`/leads/${lead.id}`} className="hover:text-vklar-accent">{lead.nom}</Link>
              </td>
              <td className="py-2">{lead.entreprise}</td>
              <td className="py-2">{lead.secteur}</td>
              <td className="py-2">{lead.source}</td>
              <td className="py-2"><StatusBadge statut={lead.statut} /></td>
              <td className="py-2">{lead.date_prochain_suivi ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

- [ ] **Step 5: Créer app/(app)/leads/new/page.tsx**

```tsx
import { LeadForm } from '@/components/LeadForm';
import { createLead } from '../actions';

export default function NewLeadPage() {
  return (
    <div>
      <h1 className="mb-4 text-xl font-semibold">Nouveau lead</h1>
      <LeadForm action={createLead} />
    </div>
  );
}
```

- [ ] **Step 6: Créer app/(app)/leads/[id]/page.tsx**

```tsx
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { LeadForm } from '@/components/LeadForm';
import { updateLead } from '../actions';
import type { Lead } from '@/lib/types';

export default async function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: lead } = await supabase.from('leads').select('*').eq('id', id).single<Lead>();

  if (!lead) notFound();

  return (
    <div>
      <h1 className="mb-4 text-xl font-semibold">{lead.nom} — {lead.entreprise}</h1>
      <LeadForm action={updateLead.bind(null, lead.id)} initial={lead} />
    </div>
  );
}
```

- [ ] **Step 7: Vérification manuelle**

Run: `npm run dev`
1. Se connecter, aller sur `/leads/new`, créer un lead avec toutes les valeurs par défaut sauf nom/entreprise/date — confirmer la redirection vers `/leads` et la présence du lead dans la table.
2. Cliquer sur le nom du lead, modifier le statut vers "Qualifié", enregistrer — confirmer que le badge de statut est mis à jour dans la liste.
3. Arrêter le serveur.

- [ ] **Step 8: Commit**

```bash
git add components/StatusBadge.tsx components/LeadForm.tsx "app/(app)/leads"
git commit -m "Add leads list, creation, and edit pages"
```

---

## Task 8: Conversion lead → client

**Files:**
- Create: `components/WonLeadForm.tsx`
- Modify: `app/(app)/leads/actions.ts` (ajouter `convertLeadToClient`)
- Modify: `app/(app)/leads/[id]/page.tsx` (afficher le panneau de conversion)

**Interfaces:**
- Consumes: `computeCheckinDates` depuis `@/lib/checkins` (Task 5), `createClient()` depuis `@/lib/supabase/server` (Task 2), `SERVICES` depuis `@/lib/types` (Task 2)
- Produces: `convertLeadToClient(leadId: string, formData: FormData)` server action ajoutée à `@/app/(app)/leads/actions`

- [ ] **Step 1: Créer components/WonLeadForm.tsx**

```tsx
'use client';

import { SERVICES, type ServiceType } from '@/lib/types';

interface WonLeadFormProps {
  action: (formData: FormData) => void;
  defaultService: ServiceType;
}

export function WonLeadForm({ action, defaultService }: WonLeadFormProps) {
  return (
    <form action={action} className="mt-6 grid max-w-2xl gap-4 rounded border border-vklar-accent/40 p-4">
      <h2 className="text-lg font-semibold text-vklar-accent">Convertir en client</h2>
      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Service(s) acheté(s)</label>
        <div className="flex flex-wrap gap-4">
          {SERVICES.map((service) => (
            <label key={service} className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="services" value={service} defaultChecked={service === defaultService} />
              {service}
            </label>
          ))}
        </div>
      </div>
      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Montant total facturé (DH)</label>
        <input type="number" name="montant_total_facture" required className="w-full rounded border border-vklar-accent/40 bg-transparent p-2 text-vklar-text" />
      </div>
      <div className="flex items-center gap-2">
        <input type="checkbox" name="acompte_paye" id="acompte_paye" />
        <label htmlFor="acompte_paye" className="text-sm text-vklar-text/80">Acompte payé</label>
      </div>
      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Montant de l&apos;acompte (DH)</label>
        <input type="number" name="acompte_montant" className="w-full rounded border border-vklar-accent/40 bg-transparent p-2 text-vklar-text" />
      </div>
      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Date de livraison (optionnelle)</label>
        <input type="date" name="date_livraison" className="w-full rounded border border-vklar-accent/40 bg-transparent p-2 text-vklar-text" />
      </div>
      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Partenaire référent (optionnel)</label>
        <input name="partenaire_referent" className="w-full rounded border border-vklar-accent/40 bg-transparent p-2 text-vklar-text" />
      </div>
      <button type="submit" className="mt-2 w-fit rounded bg-vklar-accent px-4 py-2 font-medium text-vklar-text hover:opacity-90">
        Créer le client
      </button>
    </form>
  );
}
```

- [ ] **Step 2: Ajouter convertLeadToClient dans app/(app)/leads/actions.ts**

Ajouter en haut du fichier l'import :

```ts
import { computeCheckinDates } from '@/lib/checkins';
```

Ajouter à la fin du fichier :

```ts
export async function convertLeadToClient(leadId: string, formData: FormData) {
  const supabase = await createClient();

  const { data: lead, error: leadError } = await supabase.from('leads').select('*').eq('id', leadId).single();
  if (leadError || !lead) throw new Error(leadError?.message ?? 'Lead introuvable');

  const services = formData.getAll('services').map(String);
  const dateLivraison = formData.get('date_livraison');
  const acomptePaye = formData.get('acompte_paye') === 'on';
  const acompteMontant = formData.get('acompte_montant');
  const partenaireReferent = formData.get('partenaire_referent');

  const { data: client, error: clientError } = await supabase
    .from('clients')
    .insert({
      lead_id: leadId,
      nom: lead.nom,
      entreprise: lead.entreprise,
      montant_total_facture: Number(formData.get('montant_total_facture') || 0),
      acompte_paye: acomptePaye,
      acompte_montant: acompteMontant ? Number(acompteMontant) : null,
      date_livraison: dateLivraison ? String(dateLivraison) : null,
      source_origine: lead.source,
      partenaire_referent: partenaireReferent ? String(partenaireReferent) : null,
    })
    .select()
    .single();
  if (clientError || !client) throw new Error(clientError?.message ?? 'Erreur création client');

  if (services.length > 0) {
    const { error: servicesError } = await supabase
      .from('client_services')
      .insert(services.map((service) => ({ client_id: client.id, service })));
    if (servicesError) throw new Error(servicesError.message);
  }

  if (dateLivraison) {
    const checkins = computeCheckinDates(String(dateLivraison));
    const { error: checkinsError } = await supabase
      .from('client_checkins')
      .insert(checkins.map((c) => ({ client_id: client.id, type: c.type, date_prevue: c.date_prevue })));
    if (checkinsError) throw new Error(checkinsError.message);
  }

  revalidatePath('/leads');
  revalidatePath('/clients');
  redirect(`/clients/${client.id}`);
}
```

- [ ] **Step 3: Modifier app/(app)/leads/[id]/page.tsx pour afficher le panneau de conversion**

Remplacer le contenu du fichier par :

```tsx
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { LeadForm } from '@/components/LeadForm';
import { WonLeadForm } from '@/components/WonLeadForm';
import { updateLead, convertLeadToClient } from '../actions';
import type { Lead, Client } from '@/lib/types';

export default async function LeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: lead } = await supabase.from('leads').select('*').eq('id', id).single<Lead>();

  if (!lead) notFound();

  const { data: existingClient } = await supabase
    .from('clients')
    .select('*')
    .eq('lead_id', lead.id)
    .maybeSingle<Client>();

  return (
    <div>
      <h1 className="mb-4 text-xl font-semibold">{lead.nom} — {lead.entreprise}</h1>
      <LeadForm action={updateLead.bind(null, lead.id)} initial={lead} />

      {lead.statut === 'Gagné' && !existingClient && (
        <WonLeadForm action={convertLeadToClient.bind(null, lead.id)} defaultService={lead.service_demande} />
      )}

      {existingClient && (
        <p className="mt-6 text-sm text-vklar-text/70">
          Ce lead a été converti en client —{' '}
          <Link href={`/clients/${existingClient.id}`} className="text-vklar-accent hover:underline">
            voir la fiche client
          </Link>
        </p>
      )}
    </div>
  );
}
```

- [ ] **Step 4: Vérification manuelle**

Run: `npm run dev`
1. Ouvrir un lead existant, changer son statut à "Gagné", enregistrer.
2. Le panneau "Convertir en client" doit apparaître avec le service demandé pré-coché.
3. Remplir montant + date de livraison, soumettre — confirmer la redirection vers `/clients/[id]` (page 404 attendue, elle sera créée au Task 9 — vérifier uniquement que l'URL contient bien un UUID de client).
4. Retourner sur la fiche du lead — confirmer que le message "converti en client" s'affiche à la place du formulaire de conversion.
5. Arrêter le serveur.

- [ ] **Step 5: Commit**

```bash
git add components/WonLeadForm.tsx "app/(app)/leads"
git commit -m "Add lead-to-client conversion flow with auto-generated check-ins"
```

---

## Task 9: Clients — liste et fiche détail

**Files:**
- Create: `app/(app)/clients/page.tsx`
- Create: `app/(app)/clients/actions.ts`
- Create: `app/(app)/clients/[id]/page.tsx`

**Interfaces:**
- Consumes: `computeCheckinDates` depuis `@/lib/checkins` (Task 5), `createClient()` depuis `@/lib/supabase/server` (Task 2), types `Client`, `ClientService`, `ClientCheckin` depuis `@/lib/types` (Task 2)
- Produces: `markCheckinDone(checkinId, clientId)`, `updateDeliveryDate(clientId, formData)` server actions

- [ ] **Step 1: Créer app/(app)/clients/actions.ts**

```ts
'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { computeCheckinDates } from '@/lib/checkins';

export async function markCheckinDone(checkinId: string, clientId: string) {
  const supabase = await createClient();
  const { error } = await supabase
    .from('client_checkins')
    .update({ statut: 'Fait', date_fait: new Date().toISOString().slice(0, 10) })
    .eq('id', checkinId);
  if (error) throw new Error(error.message);
  revalidatePath(`/clients/${clientId}`);
  revalidatePath('/dashboard');
}

export async function updateDeliveryDate(clientId: string, formData: FormData) {
  const supabase = await createClient();
  const dateLivraison = String(formData.get('date_livraison'));

  const { error: clientError } = await supabase
    .from('clients')
    .update({ date_livraison: dateLivraison })
    .eq('id', clientId);
  if (clientError) throw new Error(clientError.message);

  await supabase.from('client_checkins').delete().eq('client_id', clientId);

  const checkins = computeCheckinDates(dateLivraison);
  const { error: checkinsError } = await supabase
    .from('client_checkins')
    .insert(checkins.map((c) => ({ client_id: clientId, type: c.type, date_prevue: c.date_prevue })));
  if (checkinsError) throw new Error(checkinsError.message);

  revalidatePath(`/clients/${clientId}`);
  revalidatePath('/dashboard');
}
```

- [ ] **Step 2: Créer app/(app)/clients/page.tsx**

```tsx
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import type { Client, ClientCheckin } from '@/lib/types';

export default async function ClientsPage() {
  const supabase = await createClient();
  const { data: clients } = await supabase
    .from('clients')
    .select('*, client_checkins(*)')
    .order('created_at', { ascending: false });

  return (
    <div>
      <h1 className="mb-4 text-xl font-semibold">Clients</h1>
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-vklar-accent/30 text-left text-vklar-text/70">
            <th className="py-2">Nom</th>
            <th className="py-2">Entreprise</th>
            <th className="py-2">Statut</th>
            <th className="py-2">Prochain check-in</th>
          </tr>
        </thead>
        <tbody>
          {(clients ?? []).map((client: Client & { client_checkins: ClientCheckin[] }) => {
            const nextCheckin = client.client_checkins
              .filter((c) => c.statut === 'À faire')
              .sort((a, b) => a.date_prevue.localeCompare(b.date_prevue))[0];
            return (
              <tr key={client.id} className="border-b border-vklar-accent/10 hover:bg-vklar-accent/10">
                <td className="py-2">
                  <Link href={`/clients/${client.id}`} className="hover:text-vklar-accent">{client.nom}</Link>
                </td>
                <td className="py-2">{client.entreprise}</td>
                <td className="py-2">{client.statut_relation}</td>
                <td className="py-2">{nextCheckin ? `${nextCheckin.type} — ${nextCheckin.date_prevue}` : '—'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
```

- [ ] **Step 3: Créer app/(app)/clients/[id]/page.tsx**

```tsx
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { markCheckinDone, updateDeliveryDate } from '../actions';
import type { Client, ClientService, ClientCheckin } from '@/lib/types';

export default async function ClientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: client } = await supabase.from('clients').select('*').eq('id', id).single<Client>();
  if (!client) notFound();

  const { data: services } = await supabase.from('client_services').select('*').eq('client_id', id).returns<ClientService[]>();
  const { data: checkins } = await supabase
    .from('client_checkins')
    .select('*')
    .eq('client_id', id)
    .order('date_prevue', { ascending: true })
    .returns<ClientCheckin[]>();

  return (
    <div className="max-w-2xl">
      <h1 className="mb-1 text-xl font-semibold">{client.nom} — {client.entreprise}</h1>
      <p className="mb-6 text-sm text-vklar-text/70">Statut : {client.statut_relation} · Source : {client.source_origine}</p>

      <div className="mb-6 grid gap-2 text-sm">
        <p>Montant total facturé : {client.montant_total_facture} DH</p>
        <p>Acompte payé : {client.acompte_paye ? `Oui — ${client.acompte_montant ?? 0} DH` : 'Non'}</p>
        <p>Partenaire référent : {client.partenaire_referent ?? '—'}</p>
      </div>

      <div className="mb-6">
        <h2 className="mb-2 font-medium text-vklar-accent">Services achetés</h2>
        <ul className="list-disc pl-5 text-sm">
          {(services ?? []).map((s) => (
            <li key={s.id}>{s.service}</li>
          ))}
        </ul>
      </div>

      <div className="mb-6">
        <h2 className="mb-2 font-medium text-vklar-accent">Date de livraison</h2>
        <form action={updateDeliveryDate.bind(null, client.id)} className="flex items-center gap-2">
          <input type="date" name="date_livraison" defaultValue={client.date_livraison ?? ''} required className="rounded border border-vklar-accent/40 bg-transparent p-2 text-vklar-text" />
          <button type="submit" className="rounded bg-vklar-accent px-3 py-2 text-sm font-medium hover:opacity-90">
            Enregistrer et régénérer les check-ins
          </button>
        </form>
      </div>

      <div>
        <h2 className="mb-2 font-medium text-vklar-accent">Check-ins</h2>
        <ul className="grid gap-2 text-sm">
          {(checkins ?? []).map((c) => (
            <li key={c.id} className="flex items-center justify-between rounded border border-vklar-accent/20 p-2">
              <span>{c.type} — {c.date_prevue} — {c.statut}</span>
              {c.statut === 'À faire' && (
                <form action={markCheckinDone.bind(null, c.id, client.id)}>
                  <button type="submit" className="text-xs text-vklar-accent hover:underline">Marquer fait</button>
                </form>
              )}
            </li>
          ))}
          {(checkins ?? []).length === 0 && <li className="text-vklar-text/50">Aucun check-in (date de livraison non renseignée).</li>}
        </ul>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Vérification manuelle**

Run: `npm run dev`
1. Reprendre le client créé au Task 8, ouvrir `/clients/[id]` — confirmer que les services et check-ins (si date de livraison saisie) s'affichent.
2. Si aucun check-in n'existe encore, saisir une date de livraison et enregistrer — confirmer que 2 check-ins (30j et 90j) apparaissent avec les bonnes dates.
3. Cliquer "Marquer fait" sur un check-in — confirmer que son statut passe à "Fait" et que le bouton disparaît.
4. Aller sur `/clients` — confirmer que le client apparaît dans la liste avec son prochain check-in.
5. Arrêter le serveur.

- [ ] **Step 5: Commit**

```bash
git add "app/(app)/clients"
git commit -m "Add clients list and detail page with check-in management"
```

---

## Task 10: Dashboard

**Files:**
- Create: `app/(app)/dashboard/page.tsx`

**Interfaces:**
- Consumes: `countLeadsByStatus`, `conversionRateBySource`, `upcomingCheckins` depuis `@/lib/dashboard-stats` (Task 6), `createClient()` depuis `@/lib/supabase/server` (Task 2)
- Produces: page `/dashboard`

- [ ] **Step 1: Créer app/(app)/dashboard/page.tsx**

```tsx
import { createClient } from '@/lib/supabase/server';
import { countLeadsByStatus, conversionRateBySource, upcomingCheckins } from '@/lib/dashboard-stats';
import type { Lead, Client, ClientCheckin } from '@/lib/types';

export default async function DashboardPage() {
  const supabase = await createClient();

  const { data: leads } = await supabase.from('leads').select('statut, source').returns<Pick<Lead, 'statut' | 'source'>[]>();
  const { data: checkins } = await supabase
    .from('client_checkins')
    .select('*, clients(nom, entreprise)')
    .eq('statut', 'À faire')
    .returns<(ClientCheckin & { clients: Pick<Client, 'nom' | 'entreprise'> })[]>();

  const statusCounts = countLeadsByStatus(leads ?? []);
  const conversionRates = conversionRateBySource(leads ?? []);
  const upcoming = upcomingCheckins(checkins ?? [], new Date());

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold">Dashboard</h1>

      <div className="mb-8">
        <h2 className="mb-2 font-medium text-vklar-accent">Leads par statut</h2>
        <div className="flex flex-wrap gap-3">
          {Object.entries(statusCounts).map(([statut, count]) => (
            <div key={statut} className="rounded border border-vklar-accent/30 px-4 py-2 text-sm">
              <span className="text-vklar-text/70">{statut}</span> — <span className="font-semibold">{count}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mb-8">
        <h2 className="mb-2 font-medium text-vklar-accent">Taux de conversion par source</h2>
        <div className="flex flex-wrap gap-3">
          {Object.entries(conversionRates).map(([source, rate]) => (
            <div key={source} className="rounded border border-vklar-accent/30 px-4 py-2 text-sm">
              <span className="text-vklar-text/70">{source}</span> — <span className="font-semibold">{rate}%</span>
            </div>
          ))}
          {Object.keys(conversionRates).length === 0 && <p className="text-sm text-vklar-text/50">Aucune donnée pour l&apos;instant.</p>}
        </div>
      </div>

      <div>
        <h2 className="mb-2 font-medium text-vklar-accent">Check-ins à venir (7 jours)</h2>
        <ul className="grid gap-2 text-sm">
          {upcoming.map((c) => (
            <li key={c.id} className="rounded border border-vklar-accent/20 p-2">
              {c.clients.nom} — {c.clients.entreprise} — {c.type} le {c.date_prevue}
            </li>
          ))}
          {upcoming.length === 0 && <li className="text-vklar-text/50">Aucun check-in à venir cette semaine.</li>}
        </ul>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Vérification manuelle**

Run: `npm run dev`
1. Ouvrir `/dashboard` — confirmer que les compteurs de statuts correspondent aux leads créés précédemment.
2. Confirmer que le client créé au Task 8/9 apparaît dans "Check-ins à venir" si sa date de livraison est dans les 7 prochains jours (sinon, modifier temporairement la date via `/clients/[id]` pour vérifier, puis remettre la valeur d'origine si besoin).
3. Arrêter le serveur.

- [ ] **Step 3: Commit**

```bash
git add "app/(app)/dashboard"
git commit -m "Add dashboard page wiring lead and check-in stats"
```

---

## Task 11: Calculateur de devis — page

**Files:**
- Create: `components/QuoteForm.tsx`
- Create: `app/(app)/devis/actions.ts`
- Create: `app/(app)/devis/page.tsx`

**Interfaces:**
- Consumes: `calculateQuote`, `ADDON_PRICES`, `Addon` depuis `@/lib/quote-calculator` (Task 4), `createClient()` depuis `@/lib/supabase/server` (Task 2), `QUOTE_SERVICES`, `COMPLEXITES`, `PROFILS` depuis `@/lib/types` (Task 2)
- Produces: page `/devis`, `saveQuote(formData)` server action

- [ ] **Step 1: Créer components/QuoteForm.tsx**

```tsx
'use client';

import { useMemo, useState } from 'react';
import { QUOTE_SERVICES, COMPLEXITES, PROFILS, type QuoteService, type Complexite, type Profil } from '@/lib/types';
import { calculateQuote, ADDON_PRICES, type Addon } from '@/lib/quote-calculator';

const ADDON_OPTIONS: Addon[] = [...(Object.keys(ADDON_PRICES) as Addon[]), 'Délai accéléré'];

interface QuoteFormProps {
  action: (formData: FormData) => void;
  leads: { id: string; nom: string; entreprise: string }[];
}

export function QuoteForm({ action, leads }: QuoteFormProps) {
  const [service, setService] = useState<QuoteService>(QUOTE_SERVICES[0]);
  const [complexite, setComplexite] = useState<Complexite>(COMPLEXITES[0]);
  const [profil, setProfil] = useState<Profil>(PROFILS[0]);
  const [nbEtablissements, setNbEtablissements] = useState(1);
  const [addons, setAddons] = useState<Addon[]>([]);

  const result = useMemo(
    () =>
      calculateQuote({
        service,
        complexite,
        profil,
        nbEtablissements: profil === 'Chaîne multi-établissements' ? nbEtablissements : null,
        addons,
      }),
    [service, complexite, profil, nbEtablissements, addons]
  );

  function toggleAddon(addon: Addon) {
    setAddons((prev) => (prev.includes(addon) ? prev.filter((a) => a !== addon) : [...prev, addon]));
  }

  return (
    <form action={action} className="grid max-w-2xl gap-4">
      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Type de service</label>
        <select name="service" value={service} onChange={(e) => setService(e.target.value as QuoteService)} className="w-full rounded border border-vklar-accent/40 bg-vklar-bg p-2 text-vklar-text">
          {QUOTE_SERVICES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Complexité</label>
        <select name="complexite" value={complexite} onChange={(e) => setComplexite(e.target.value as Complexite)} className="w-full rounded border border-vklar-accent/40 bg-vklar-bg p-2 text-vklar-text">
          {COMPLEXITES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Profil client</label>
        <select name="profil_client" value={profil} onChange={(e) => setProfil(e.target.value as Profil)} className="w-full rounded border border-vklar-accent/40 bg-vklar-bg p-2 text-vklar-text">
          {PROFILS.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
      </div>

      {profil === 'Chaîne multi-établissements' && (
        <div>
          <label className="mb-1 block text-sm text-vklar-text/80">Nombre d&apos;établissements</label>
          <input
            type="number"
            name="nb_etablissements"
            min={1}
            value={nbEtablissements}
            onChange={(e) => setNbEtablissements(Number(e.target.value))}
            className="w-full rounded border border-vklar-accent/40 bg-transparent p-2 text-vklar-text"
          />
        </div>
      )}

      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Add-ons</label>
        <div className="grid gap-2">
          {ADDON_OPTIONS.map((addon) => (
            <label key={addon} className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="addons" value={addon} checked={addons.includes(addon)} onChange={() => toggleAddon(addon)} />
              {addon}
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm text-vklar-text/80">Lier à un lead existant (optionnel)</label>
        <select name="lead_id" defaultValue="" className="w-full rounded border border-vklar-accent/40 bg-vklar-bg p-2 text-vklar-text">
          <option value="">— Aucun —</option>
          {leads.map((lead) => (
            <option key={lead.id} value={lead.id}>{lead.nom} — {lead.entreprise}</option>
          ))}
        </select>
      </div>

      <div className="rounded border border-vklar-accent/40 p-4">
        <p className="text-lg font-semibold text-vklar-accent">
          {result.prixUniqueEstime} DH <span className="text-sm font-normal text-vklar-text/70">prix unique estimé</span>
        </p>
        <p className="text-lg font-semibold text-vklar-accent">
          {result.recurrentMensuelEstime} DH/mois <span className="text-sm font-normal text-vklar-text/70">récurrent estimé</span>
        </p>
        <p className="mt-2 text-xs text-vklar-text/60">Estimation — devis final sous 48h</p>
      </div>

      <button type="submit" className="w-fit rounded bg-vklar-accent px-4 py-2 font-medium text-vklar-text hover:opacity-90">
        Sauvegarder ce devis
      </button>
    </form>
  );
}
```

- [ ] **Step 2: Créer app/(app)/devis/actions.ts**

```ts
'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { calculateQuote, type Addon } from '@/lib/quote-calculator';
import type { QuoteService, Complexite, Profil } from '@/lib/types';

export async function saveQuote(formData: FormData) {
  const service = String(formData.get('service')) as QuoteService;
  const complexite = String(formData.get('complexite')) as Complexite;
  const profil = String(formData.get('profil_client')) as Profil;
  const nbEtablissementsRaw = formData.get('nb_etablissements');
  const nbEtablissements = profil === 'Chaîne multi-établissements' && nbEtablissementsRaw ? Number(nbEtablissementsRaw) : null;
  const addons = formData.getAll('addons').map(String) as Addon[];
  const leadId = formData.get('lead_id');

  const result = calculateQuote({ service, complexite, profil, nbEtablissements, addons });

  const supabase = await createClient();
  const { error } = await supabase.from('quotes').insert({
    lead_id: leadId ? String(leadId) : null,
    type_service: service,
    complexite,
    profil_client: profil,
    nb_etablissements: nbEtablissements,
    addons,
    prix_unique_estime: result.prixUniqueEstime,
    recurrent_mensuel_estime: result.recurrentMensuelEstime,
  });
  if (error) throw new Error(error.message);

  revalidatePath('/devis');
}
```

- [ ] **Step 3: Créer app/(app)/devis/page.tsx**

```tsx
import { createClient } from '@/lib/supabase/server';
import { QuoteForm } from '@/components/QuoteForm';
import { saveQuote } from './actions';
import type { Lead, Quote } from '@/lib/types';

export default async function DevisPage() {
  const supabase = await createClient();
  const { data: leads } = await supabase.from('leads').select('id, nom, entreprise').returns<Pick<Lead, 'id' | 'nom' | 'entreprise'>[]>();
  const { data: quotes } = await supabase.from('quotes').select('*').order('created_at', { ascending: false }).returns<Quote[]>();

  return (
    <div>
      <h1 className="mb-4 text-xl font-semibold">Calculateur de devis</h1>
      <QuoteForm action={saveQuote} leads={leads ?? []} />

      <div className="mt-10">
        <h2 className="mb-2 font-medium text-vklar-accent">Historique des devis</h2>
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-vklar-accent/30 text-left text-vklar-text/70">
              <th className="py-2">Date</th>
              <th className="py-2">Service</th>
              <th className="py-2">Prix unique</th>
              <th className="py-2">Récurrent</th>
            </tr>
          </thead>
          <tbody>
            {(quotes ?? []).map((q) => (
              <tr key={q.id} className="border-b border-vklar-accent/10">
                <td className="py-2">{new Date(q.created_at).toLocaleDateString('fr-FR')}</td>
                <td className="py-2">{q.type_service}</td>
                <td className="py-2">{q.prix_unique_estime} DH</td>
                <td className="py-2">{q.recurrent_mensuel_estime} DH/mois</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Vérification manuelle**

Run: `npm run dev`
1. Ouvrir `/devis`, sélectionner "E-commerce" / "Complexe" / "Chaîne multi-établissements" avec 3 établissements, cocher "Langue supplémentaire" et "Délai accéléré" — confirmer que le prix unique affiché est **33905 DH** et le récurrent **1890 DH/mois** (mêmes valeurs que le test unitaire du Task 4).
2. Sauvegarder le devis, confirmer qu'il apparaît dans l'historique en bas de page avec les bons montants.
3. Recommencer en liant le devis à un lead existant — confirmer l'absence d'erreur.
4. Arrêter le serveur.

- [ ] **Step 5: Commit**

```bash
git add components/QuoteForm.tsx "app/(app)/devis"
git commit -m "Add quote calculator page with live preview and save-to-history"
```

---

## Task 12: Redirection racine, README et vérification finale

**Files:**
- Modify: `app/page.tsx`
- Create: `README.md`

**Interfaces:**
- Consumes: rien
- Produces: rien (dernier task)

- [ ] **Step 1: Remplacer app/page.tsx par une redirection**

```tsx
import { redirect } from 'next/navigation';

export default function Home() {
  redirect('/dashboard');
}
```

- [ ] **Step 2: Créer README.md**

```markdown
# VKLAR — Outil interne (CRM + Calculateur de devis)

Application interne à 2 utilisateurs pour VKLAR : suivi des leads/clients et calculateur de devis estimatif.

## Setup local

1. `npm install`
2. Créer un projet gratuit sur https://supabase.com
3. Dans le SQL Editor du projet Supabase, exécuter `supabase/migrations/0001_init.sql`
4. Copier `.env.local.example` vers `.env.local` et renseigner `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` (Project Settings > API)
5. Dans Authentication > Users du projet Supabase, créer les 2 comptes email/mot de passe de l'équipe
6. `npm run dev` puis ouvrir http://localhost:3000

## Tests

`npm test` — lance les tests unitaires Vitest sur la logique pure (`lib/quote-calculator.ts`, `lib/checkins.ts`, `lib/dashboard-stats.ts`). Le reste de l'application (pages, Server Actions) est vérifié manuellement, ce projet n'ayant que 2 utilisateurs internes.

## Déploiement (Vercel)

1. Connecter le repo Git à un nouveau projet Vercel
2. Renseigner les mêmes variables d'environnement (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) dans Vercel > Settings > Environment Variables
3. Déployer — aucune configuration supplémentaire nécessaire (Next.js est détecté automatiquement)
```

- [ ] **Step 3: Vérification finale de bout en bout**

Run: `npm test`
Expected: PASS (7 tests au total : 3 quote-calculator + 1 checkins + 3 dashboard-stats)

Run: `npm run build`
Expected: build réussi sans erreur TypeScript

Run: `npm run dev`
Parcourir le flux complet manuellement :
1. `/` redirige vers `/login` (non connecté)
2. Connexion → redirige vers `/dashboard`
3. Créer un lead, le faire passer par tous les statuts jusqu'à "Gagné", le convertir en client avec une date de livraison
4. Vérifier sur `/clients/[id]` que les 2 check-ins existent avec les bonnes dates
5. Vérifier sur `/dashboard` que les compteurs et le taux de conversion reflètent ce lead
6. Créer un devis sur `/devis`, le sauvegarder, vérifier son apparition dans l'historique
7. Se déconnecter — confirmer la redirection vers `/login`

Arrêter le serveur.

- [ ] **Step 4: Commit**

```bash
git add app/page.tsx README.md
git commit -m "Wire root redirect and add setup README"
```

---

## Task 13: Fiche client — ajout de service et bascule de statut

**Files:**
- Modify: `app/(app)/clients/actions.ts` (ajouter `addClientService`, `toggleClientStatus`)
- Modify: `app/(app)/clients/[id]/page.tsx` (afficher le formulaire d'ajout de service et le bouton de bascule de statut)

**Interfaces:**
- Consumes: `createClient()` depuis `@/lib/supabase/server` (Task 2), `SERVICES`, `ClientStatut` depuis `@/lib/types` (Task 2)
- Produces: `addClientService(clientId: string, formData: FormData)`, `toggleClientStatus(clientId: string, currentStatus: ClientStatut)` server actions ajoutées à `@/app/(app)/clients/actions`

Ce task comble un écart avec le spec original : la fiche client était en lecture seule pour les services achetés (pas de vente croisée possible après coup) et n'avait aucun moyen de basculer le statut Actif/Inactif.

- [ ] **Step 1: Ajouter addClientService et toggleClientStatus dans app/(app)/clients/actions.ts**

Ajouter à l'import existant en haut du fichier le type `ClientStatut` :

```ts
import type { ClientStatut } from '@/lib/types';
```

Ajouter à la fin du fichier :

```ts
export async function addClientService(clientId: string, formData: FormData) {
  const service = String(formData.get('service'));
  const supabase = await createClient();
  const { error } = await supabase.from('client_services').insert({ client_id: clientId, service });
  if (error) throw new Error(error.message);
  revalidatePath(`/clients/${clientId}`);
}

export async function toggleClientStatus(clientId: string, currentStatus: ClientStatut) {
  const nextStatus: ClientStatut = currentStatus === 'Actif' ? 'Inactif' : 'Actif';
  const supabase = await createClient();
  const { error } = await supabase.from('clients').update({ statut_relation: nextStatus }).eq('id', clientId);
  if (error) throw new Error(error.message);
  revalidatePath(`/clients/${clientId}`);
  revalidatePath('/clients');
}
```

Do not modify `markCheckinDone` or `updateDeliveryDate` — this step is purely additive to the file.

- [ ] **Step 2: Modifier app/(app)/clients/[id]/page.tsx**

Remplacer le contenu du fichier par :

```tsx
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { markCheckinDone, updateDeliveryDate, addClientService, toggleClientStatus } from '../actions';
import { SERVICES } from '@/lib/types';
import type { Client, ClientService, ClientCheckin } from '@/lib/types';

export default async function ClientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: client } = await supabase.from('clients').select('*').eq('id', id).single<Client>();
  if (!client) notFound();

  const { data: services } = await supabase.from('client_services').select('*').eq('client_id', id).returns<ClientService[]>();
  const { data: checkins } = await supabase
    .from('client_checkins')
    .select('*')
    .eq('client_id', id)
    .order('date_prevue', { ascending: true })
    .returns<ClientCheckin[]>();

  const purchasedServices = new Set((services ?? []).map((s) => s.service));
  const availableServices = SERVICES.filter((s) => !purchasedServices.has(s));

  return (
    <div className="max-w-2xl">
      <div className="mb-1 flex items-center justify-between">
        <h1 className="text-xl font-semibold">{client.nom} — {client.entreprise}</h1>
        <form action={toggleClientStatus.bind(null, client.id, client.statut_relation)}>
          <button type="submit" className="rounded border border-vklar-accent/40 px-3 py-1 text-xs hover:bg-vklar-accent/10">
            Marquer {client.statut_relation === 'Actif' ? 'Inactif' : 'Actif'}
          </button>
        </form>
      </div>
      <p className="mb-6 text-sm text-vklar-text/70">Statut : {client.statut_relation} · Source : {client.source_origine}</p>

      <div className="mb-6 grid gap-2 text-sm">
        <p>Montant total facturé : {client.montant_total_facture} DH</p>
        <p>Acompte payé : {client.acompte_paye ? `Oui — ${client.acompte_montant ?? 0} DH` : 'Non'}</p>
        <p>Partenaire référent : {client.partenaire_referent ?? '—'}</p>
      </div>

      <div className="mb-6">
        <h2 className="mb-2 font-medium text-vklar-accent">Services achetés</h2>
        <ul className="mb-3 list-disc pl-5 text-sm">
          {(services ?? []).map((s) => (
            <li key={s.id}>{s.service}</li>
          ))}
          {(services ?? []).length === 0 && <li className="text-vklar-text/50">Aucun service enregistré.</li>}
        </ul>
        {availableServices.length > 0 && (
          <form action={addClientService.bind(null, client.id)} className="flex items-center gap-2">
            <select name="service" className="rounded border border-vklar-accent/40 bg-vklar-bg p-2 text-sm text-vklar-text">
              {availableServices.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <button type="submit" className="rounded bg-vklar-accent px-3 py-2 text-sm font-medium hover:opacity-90">
              Ajouter un service
            </button>
          </form>
        )}
      </div>

      <div className="mb-6">
        <h2 className="mb-2 font-medium text-vklar-accent">Date de livraison</h2>
        <form action={updateDeliveryDate.bind(null, client.id)} className="flex items-center gap-2">
          <input type="date" name="date_livraison" defaultValue={client.date_livraison ?? ''} required className="rounded border border-vklar-accent/40 bg-transparent p-2 text-vklar-text" />
          <button type="submit" className="rounded bg-vklar-accent px-3 py-2 text-sm font-medium hover:opacity-90">
            Enregistrer et régénérer les check-ins
          </button>
        </form>
      </div>

      <div>
        <h2 className="mb-2 font-medium text-vklar-accent">Check-ins</h2>
        <ul className="grid gap-2 text-sm">
          {(checkins ?? []).map((c) => (
            <li key={c.id} className="flex items-center justify-between rounded border border-vklar-accent/20 p-2">
              <span>{c.type} — {c.date_prevue} — {c.statut}</span>
              {c.statut === 'À faire' && (
                <form action={markCheckinDone.bind(null, c.id, client.id)}>
                  <button type="submit" className="text-xs text-vklar-accent hover:underline">Marquer fait</button>
                </form>
              )}
            </li>
          ))}
          {(checkins ?? []).length === 0 && <li className="text-vklar-text/50">Aucun check-in (date de livraison non renseignée).</li>}
        </ul>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Vérification**

Run: `npx tsc --noEmit` — expected: no errors.
Run: `npm run build` — expected: succeeds.
Manual browser verification (deferred until Supabase is provisioned, same limitation as prior tasks): once available, confirm a service can be added to a client without duplicating an existing one (the dropdown should shrink as services are added), and that the Actif/Inactif button flips the displayed status.

- [ ] **Step 4: Commit**

```bash
git add "app/(app)/clients"
git commit -m "Allow adding cross-sell services and toggling client status from the detail page"
```

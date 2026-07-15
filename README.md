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

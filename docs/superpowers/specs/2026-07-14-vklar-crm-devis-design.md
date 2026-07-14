# VKLAR — CRM interne & Calculateur de devis

Date : 2026-07-14
Statut : Approuvé

## Contexte

VKLAR est une agence de croissance digitale (sites Next.js/Tailwind, automatisation Python) au Maroc, gérée par 2 personnes. Besoin d'un outil interne gratuit à héberger, remplaçant un CRM payant, avec deux modules : suivi leads/clients et un calculateur de devis estimatif.

Priorité explicite : simplicité et rapidité de mise en place, pas de fonctionnalités avancées. Outil pour 2 utilisateurs, pas un produit à vendre.

## Stack & architecture

- **Next.js 14+ (App Router, TypeScript)** + **Tailwind CSS**
- **Supabase** : Postgres (données) + Supabase Auth (email/mot de passe)
- **Déploiement Vercel** (gratuit), variables d'env pour les clés Supabase
- Server Components + Server Actions pour toute la logique métier — pas de couche API REST séparée
- `middleware.ts` protège toutes les routes sauf `/login` en vérifiant la session Supabase

**Pourquoi Supabase plutôt que SQLite** : Vercel a un système de fichiers éphémère (chaque déploiement/instance repart de zéro), donc SQLite perdrait les données. Supabase (Postgres managé, gratuit) persiste correctement et inclut l'auth prête à l'emploi.

## Authentification

- Supabase Auth, provider email/mot de passe
- 2 comptes créés manuellement dans le dashboard Supabase (pas d'inscription self-service dans l'app)
- Page `/login` simple (email + mot de passe), redirection vers `/dashboard` si déjà connecté
- Pas de gestion de rôles/permissions différenciées entre les 2 utilisateurs — accès identique

## Modèle de données (Postgres)

### `leads`
| champ | type | notes |
|---|---|---|
| id | uuid pk | |
| nom | text | |
| entreprise | text | |
| secteur | enum | Clinique / Immobilier / Retail multi-points de vente / E-commerce / Centre de formation / B2B / Autre |
| source | enum | LinkedIn / Instagram / Facebook / Upwork-Fiverr / Partenaire / Recommandation client |
| date_premier_contact | date | |
| statut | enum | Nouveau / Qualifié / Devis envoyé / En négociation / Gagné / Perdu |
| service_demande | enum | Site vitrine / E-commerce / SEO / Autre |
| budget_estime | numeric | |
| notes | text | libre |
| date_prochain_suivi | date | nullable |
| partenaire_referent | text | nullable, optionnel |
| created_at, updated_at | timestamptz | |

### `clients`
| champ | type | notes |
|---|---|---|
| id | uuid pk | |
| lead_id | uuid fk → leads, unique | lead d'origine |
| nom | text | |
| entreprise | text | |
| montant_total_facture | numeric | |
| acompte_paye | boolean | |
| acompte_montant | numeric | nullable |
| date_livraison | date | nullable au moment de la création |
| statut_relation | enum | Actif / Inactif, défaut Actif |
| source_origine | enum | copiée de `leads.source` à la création, non modifiable |
| partenaire_referent | text | nullable |
| created_at | timestamptz | |

### `client_services` (join table — vente croisée)
| champ | type | notes |
|---|---|---|
| id | uuid pk | |
| client_id | uuid fk → clients | |
| service | enum | Site vitrine / E-commerce / SEO / Autre |

### `client_checkins`
| champ | type | notes |
|---|---|---|
| id | uuid pk | |
| client_id | uuid fk → clients | |
| type | enum | `30j` / `90j` |
| date_prevue | date | = date_livraison + 30 ou + 90 |
| statut | enum | À faire / Fait |
| date_fait | date | nullable |

Deux lignes (`30j` et `90j`) sont créées/recalculées automatiquement dès que `date_livraison` est renseignée ou modifiée sur le client (via Server Action, pas de trigger SQL nécessaire vu le volume).

### `quotes` (historique du calculateur de devis)
| champ | type | notes |
|---|---|---|
| id | uuid pk | |
| lead_id | uuid fk → leads | nullable (devis exploratoire sans lead) |
| type_service | enum | Site vitrine / E-commerce / SEO avancé |
| complexite | enum | Simple / Moyen / Complexe |
| profil_client | enum | PME locale / Chaîne multi-établissements / International / Secteur réglementé |
| nb_etablissements | integer | nullable, utilisé seulement si profil = Chaîne multi-établissements |
| addons | jsonb | liste des add-ons cochés |
| prix_unique_estime | numeric | résultat calculé |
| recurrent_mensuel_estime | numeric | résultat calculé |
| created_at | timestamptz | |

## Module 1 — CRM Leads & Clients

### Vues
- **`/dashboard`** : compteur de leads par statut (cartes), taux de conversion par source (% de leads "Gagné" / total leads de cette source), liste des check-ins (30j + 90j) dont `date_prevue` est dans les 7 prochains jours et `statut = À faire`
- **`/leads`** : table triable/filtrable (par statut, secteur, source), bouton "Nouveau lead"
- **`/leads/[id]`** : formulaire d'édition de tous les champs du lead
- **`/clients`** : table des clients (nom, entreprise, statut relation, prochain check-in)
- **`/clients/[id]`** : fiche détail — infos client, services achetés (multi-select), check-ins avec bouton "Marquer fait"

### Flux "lead gagné"
Quand le statut d'un lead passe à **Gagné** (changement de statut sur la fiche lead), un formulaire s'ouvre pour saisir les champs propres au client :
- Service(s) acheté(s) (pré-rempli avec `service_demande` du lead, modifiable/multi)
- Montant total facturé
- Acompte payé (oui/non + montant)
- Date de livraison (optionnelle à ce stade — peut être ajoutée plus tard)
- Partenaire référent (optionnel)

Un Server Action crée l'enregistrement `clients` (avec `source_origine` copiée du lead, `lead_id` renseigné), les lignes `client_services`, et génère les `client_checkins` si `date_livraison` est déjà connue. Le lead reste consultable en lecture (historique), son statut affiche "Gagné".

## Module 2 — Calculateur de devis

### Formulaire
1. Type de service (radio) : Site vitrine / E-commerce / SEO avancé
2. Complexité (radio) : Simple (×1,0) / Moyen (×1,3) / Complexe (×1,7, défaut si sélectionné)
3. Profil client (radio) : PME locale (×1,0) / Chaîne multi-établissements (×1,4 × nombre d'établissements, champ numérique affiché conditionnellement) / International (×1,2) / Secteur réglementé (×1,2)
4. Add-ons (cases à cocher) : Langue supplémentaire (+650 DH) / Rédaction de contenu (+450 DH) / Formation back-office (+200 DH) / Délai accéléré (+25% du prix de base brut du service)

### Prix de base par service
| service | base unique | récurrent mensuel |
|---|---|---|
| Site vitrine | 2 500 DH | 250 DH/mois |
| E-commerce | 4 500 DH | 450 DH/mois |
| SEO avancé | 0 DH (pas de prix unique) | 800 DH/mois |

### Calcul
```
# Multiplicateur profil — utilisé pour le prix unique (toutes les valeurs s'appliquent)
multiplicateur_profil_prix_unique = 1.4 × nb_etablissements   si profil = Chaîne multi-établissements
                                   = 1.2                        si profil = International ou Secteur réglementé
                                   = 1.0                        si profil = PME locale

prix_unique_estime = (base_unique × multiplicateur_complexite × multiplicateur_profil_prix_unique)
                     + somme(addons cochés, "Délai accéléré" = 25% × base_unique)

# Multiplicateur profil — utilisé pour le récurrent : uniquement appliqué si Chaîne, sinon ×1
multiplicateur_profil_recurrent = 1.4 × nb_etablissements   si profil = Chaîne multi-établissements
                                 = 1.0                        pour tous les autres profils (International, Secteur réglementé, PME locale)

recurrent_mensuel_estime = base_recurrent × multiplicateur_profil_recurrent   (jamais multiplié par la complexité)
```

Cas SEO avancé : `base_unique = 0`, donc `prix_unique_estime` = uniquement la somme des add-ons cochés (le "Délai accéléré" vaudrait alors 0 DH puisque 25% de 0 = 0 — cas limite accepté).

### Affichage résultat
- Prix unique estimé (DH)
- Récurrent mensuel estimé (DH/mois), affiché séparément
- Mention obligatoire : *"Estimation — devis final sous 48h"*
- Bouton "Sauvegarder ce devis" → Server Action qui insère dans `quotes`, avec sélecteur optionnel pour rattacher à un lead existant (recherche par nom/entreprise)

## Design (identité VKLAR)

- Thème sombre fixe, pas de mode clair : fond `#00080E`, accent `#265D83`, texte `#D3E4F0`
- Interface entièrement en français
- Priorité desktop (outil interne, usage bureau), pas d'effort responsive mobile poussé
- Composants simples : tables triables, formulaires standards, badges de statut colorés (ex. Gagné = vert accent, Perdu = rouge atténué, etc. — palette dérivée de l'accent bleu, pas de nouvelles couleurs criardes)

## Hors périmètre (explicitement exclu)

- Pas de gestion de rôles/permissions
- Pas d'emailing automatique (relances, notifications) — les rappels sont visuels sur le dashboard uniquement
- Pas d'import/export CSV en v1
- Pas de facturation réelle (le montant facturé est une donnée informative, pas un vrai module de facturation/PDF)
- Pas de multi-devise (DH uniquement)
- Pas de tests automatisés poussés vu l'échelle (2 utilisateurs) — vérification manuelle du flux principal avant livraison

## Points validés explicitement avec l'utilisateur

- Hébergement Vercel confirmé → justifie le choix Supabase plutôt que SQLite
- Auth : login Supabase Auth email/mdp (pas de mot de passe partagé)
- Check-ins : deux étapes distinctes 30j et 90j, chacune avec son propre statut
- Devis : sauvegardés en base et rattachables à un lead existant
- Calcul du multiplicateur profil "Chaîne multi-établissements" = 1,4 × nombre d'établissements (validé tel quel malgré la croissance rapide pour les grandes chaînes)
- Cas SEO avancé sans prix de base unique (validé tel quel)

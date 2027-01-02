# Booking App

API de réservation de rendez-vous médicaux : les médecins publient leurs horaires, les patients réservent un créneau libre, et chacun peut consulter ou annuler ses rendez-vous.

## En ligne

- Documentation interactive : https://booking-app-one-omega.vercel.app/docs
- État de l'API : https://booking-app-one-omega.vercel.app/health

Hébergée sur Vercel (région Frankfurt), base PostgreSQL sur Neon. Chaque merge sur `main` redéploie automatiquement l'API et applique les migrations.

### Comptes de démonstration

Mot de passe commun : `demo-booking-2027`

| Rôle | Email |
|---|---|
| Patient | `patient@demo.example.com` |
| Médecin (Casablanca) | `salma.bennani@demo.example.com` |
| Médecin (Paris) | `claire.martin@demo.example.com` |
| Médecin (Toronto) | `emily.carter@demo.example.com` |

Dans Swagger : `POST /auth/login`, copier l'`accessToken`, puis cliquer sur **Authorize**.

## Fonctionnalités

- Inscription, connexion, renouvellement de session et déconnexion (JWT + refresh token)
- Trois rôles : patient (`CLIENT`), médecin (`PROVIDER`), administrateur (`ADMIN`)
- Catalogue des services (durée, prix), géré par l'administrateur
- Profil et horaires hebdomadaires des médecins, chacun dans son fuseau horaire
- Calcul des créneaux libres (changements d'heure compris)
- Réservation, consultation et annulation des rendez-vous, sans double réservation possible
- Documentation interactive Swagger sur `/docs`

## Stack

Node.js, Express 5, TypeScript, PostgreSQL, Prisma, Zod, Vitest, Supertest, Biome, GitHub Actions, Vercel, Neon. Frontend : voir plus bas.

## Structure

| Dossier | Contenu |
|---|---|
| `apps/api` | API REST (Express, Prisma) |
| `apps/web` | Frontend MediSlot (React, interface en anglais) |

## Lancer l'API

    docker compose up -d
    cd apps/api
    npm install
    cp .env.example .env
    npx prisma migrate dev
    npx prisma generate
    npm run dev

Avant `npm run dev`, remplis `JWT_SECRET` dans `.env` : l'API refuse de démarrer sans un secret d'au moins 32 caractères. Pour en générer un :

    node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"

`npx prisma generate` est nécessaire, car `src/generated` n'est pas sur GitHub.

Pour créer le compte administrateur (à partir des variables `ADMIN_*` de `.env`) :

    npm run create-admin

Pour ajouter les données de démonstration (services, médecins, horaires, comptes de démo) :

    npm run seed:demo

Le script peut être relancé sans créer de doublons.

## Lancer le frontend

Avec l'API lancée sur le port 3000 :

    cd apps/web
    npm install
    npm run dev

Le frontend est servi sur http://localhost:5173. Il appelle l'API via `/api` : le proxy de Vite (en local) et une réécriture Vercel (en production) transmettent ces requêtes à l'API, si bien que le navigateur ne voit qu'un seul site.

Stack : React 19, TypeScript, Vite, Tailwind CSS, shadcn/ui, React Router, TanStack Query, Vitest, Testing Library.

## Variables d'environnement

Elles sont vérifiées au démarrage (`src/lib/env.ts`).

| Variable | Obligatoire | Rôle |
|---|---|---|
| `DATABASE_URL` | oui | URL PostgreSQL (`postgresql://…`) |
| `JWT_SECRET` | oui | Secret de signature des tokens, au moins 32 caractères aléatoires |
| `PORT` | non | Port de l'API (3000 par défaut) |
| `NODE_ENV` | non | `development`, `test` ou `production` |
| `CORS_ORIGINS` | non | Sites autorisés à appeler l'API depuis un navigateur, séparés par des virgules (`http://localhost:5173` par défaut) |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | pour `create-admin` | Compte administrateur |

## Sécurité

- Mots de passe hachés avec bcrypt ; le hash n'est jamais renvoyé
- Access token JWT de 15 minutes ; refresh token aléatoire de 7 jours, stocké haché en base et envoyé dans un cookie `httpOnly`, `sameSite: strict`
- Contrôle des rôles sur chaque route protégée ; l'identité vient toujours du token, jamais du corps de la requête
- Un rendez-vous qui ne concerne pas l'utilisateur renvoie 404, pour ne pas révéler son existence
- Double réservation impossible, même en cas de requêtes simultanées : contrainte d'exclusion PostgreSQL
- Validation de toutes les entrées avec Zod
- En-têtes de sécurité (helmet), CORS limité aux origines connues
- 10 tentatives de connexion ou d'inscription par adresse IP toutes les 15 minutes

## Tests et qualité

    npm test           # tests unitaires et d'intégration (base booking_test)
    npm run lint       # Biome
    npm run typecheck  # TypeScript

La CI GitHub Actions lance ces vérifications pour l'API et le frontend (avec son build) à chaque pull request.

## Déploiement

| Variable Vercel | Valeur |
|---|---|
| `DATABASE_URL` | URL Neon avec pooling (`-pooler`), utilisée par l'API |
| `DIRECT_URL` | URL Neon directe, utilisée par les migrations |
| `JWT_SECRET` | secret propre à la production |
| `NODE_ENV` | `production` |

Le script `vercel-build` génère le client Prisma, puis lance `prisma migrate deploy` **uniquement pour la production** (`VERCEL_ENV=production`) : une pull request ne modifie jamais la base avant d'être mergée. Pour laisser à Neon le temps de sortir de veille, `DIRECT_URL` se termine par `&connect_timeout=30`.

**Limite connue :** le rate limiting est gardé en mémoire ; en serverless, chaque instance a son propre compteur, la limite est donc approximative.

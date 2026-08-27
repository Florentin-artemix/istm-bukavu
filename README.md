# Plateforme Web d'Inscription — ISTM-Bukavu

Monorepo Full-Stack TypeScript de la plateforme web d'inscription officielle de l'**Institut Supérieur des Techniques Médicales de Bukavu (ISTM-Bukavu)**.

## Architecture

Le monorepo est géré avec `pnpm workspaces` et structuré comme suit :

- `apps/api` : API REST NestJS avec Prisma ORM et PostgreSQL.
- `apps/web` : Single Page Application React + Vite + Tailwind CSS.
- `packages/validation` : Schémas de validation Zod partagés.
- `packages/api-contracts` : Contrats d'API et types DTO unifiés.
- `packages/config` : Configurations partagées (ESLint, TypeScript, Prettier).
- `docs/decisions/` : Registre des questions ouvertes et ADRs d'architecture.

## Prérequis

- Node.js LTS (v20.18.0+)
- pnpm (v9+)
- PostgreSQL (v15+) ou Docker Desktop

## Installation et Démarrage

```bash
# Installation des dépendances
pnpm install

# Démarrage en développement (API + Frontend)
pnpm dev

# Génération du client Prisma
pnpm prisma:generate

# Exécution des migrations Prisma
pnpm prisma:migrate:dev

# Remplissage initial de la base de données (Seed)
pnpm prisma:seed
```

## Validation & Qualité

```bash
# Vérification du typage TypeScript strict
pnpm typecheck

# Linter
pnpm lint

# Formatage
pnpm format:check

# Tests
pnpm test
```

## Licence

Propriété exclusive de l'ISTM-Bukavu. Tous droits réservés.

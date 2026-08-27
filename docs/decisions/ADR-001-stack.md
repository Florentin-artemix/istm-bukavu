# ADR-001 : Choix de la Stack Technologique et Architecture Monorepo

- **Statut :** Accepté
- **Date :** 2026-08-26
- **Décideurs :** Équipe de Développement / Gemini Agent

## Contexte

La plateforme web d'inscription de l'ISTM-Bukavu doit remplacer un ancien prototype PHP/MySQL par une solution moderne, sécurisée, maintenable et testable de bout en bout.

## Décision

Adopter une architecture **Monorepo pnpm workspaces** avec :

- **Langage unique** : TypeScript strict de bout en bout (`strict: true`).
- **Backend API** : NestJS avec API REST sous `/api/v1`.
- **Base de données & ORM** : PostgreSQL avec Prisma ORM.
- **Frontend SPA** : React 18+ avec Vite.js, React Router v6, TanStack Query v5, React Hook Form, Tailwind CSS et Lucide icons.
- **Validation distribuée** : Package partagé `packages/validation` utilisant Zod, consommé par le frontend et le backend.

## Conséquences

- **Avantages** : Typage partagé sans duplication, maintenabilité renforcée, validation unifiée, isolation des packages.
- **Inconvénients** : Nécessite une rigueur stricte sur le versionnage des paquets internes du monorepo.

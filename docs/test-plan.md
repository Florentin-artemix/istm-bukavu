# Plan de Tests & Stratégie d'Assurance Qualité — ISTM-Bukavu

Ce document définit la stratégie de test, la couverture automatisée et les critères d'acceptation appliqués à la plateforme de candidature de l'**ISTM-Bukavu**.

---

## 1. Niveaux de Tests

| Niveau                           | Périmètre                                                                                            | Outil                 | Fréquence             |
| -------------------------------- | ---------------------------------------------------------------------------------------------------- | --------------------- | --------------------- |
| **Compilation Stricte**          | Vérification de tous les types TypeScript (`exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`) | `pnpm typecheck`      | À chaque modification |
| **Tests Unitaires Métier**       | Schémas Zod, détection de doublons, code de suivi, machine à états, validation Magic Bytes           | `node --test` + `tsx` | À chaque commit       |
| **Tests d'Intégration Stockage** | Écriture physique, empreinte SHA-256, lecture par flux streaming, suppression compensatoire          | `node --test` + `tsx` | À chaque commit       |
| **Smoke Tests E2E**              | Vérification de bout en bout de l'API, des routes publiques et du cycle de vie                       | `node --test` + `tsx` | Pré-livraison         |
| **Build de Production**          | Compilation complète NestJS et packaging Rollup/Vite de la SPA                                       | `pnpm build`          | Pré-livraison         |
| **Conformité de Style**          | Respect des règles de formatage Prettier                                                             | `pnpm format:check`   | En continu            |

---

## 2. Suites de Tests Automatisés

### Suite 1 : Candidatures & Validation Métier (`test/applications.test.ts`)

- Validation d'une candidature complète conforme aux contrats Zod.
- Rejet si le pourcentage Exetat est inférieur au seuil minimal de 50%.
- Rejet si le second choix de filière est strictement identique au premier choix.
- Rejet sans la déclaration sur l'honneur obligatoire.
- Rejet en cas d'adresse email invalide.
- Vérification du format du code de suivi `ISTM-YYYY-XXXXXX` et exclusion des caractères ambigus (`0`, `O`, `1`, `I`, `L`).

### Suite 2 : Sécurisation Documentaire & Stockage Privé (`test/documents.test.ts`)

- Détection de la signature binaire réelle d'un document PDF (`%PDF`).
- Détection de la signature binaire réelle d'une image JPEG (`SOI`).
- Détection de la signature binaire réelle d'une image PNG.
- Rejet des fichiers texte ou exécutables (`MZ`, `<?php`) masqués sous une fausse extension.
- Rejet en cas d'incohérence entre l'extension déclarée et le type binaire réel (ex: PNG nommé `.jpg`).
- Rejet d'un fichier excédant la limite maximale autorisée.
- Assainissement anti-traversal du nom de fichier original (suppression de `../../`, null bytes et caractères de contrôle).
- Écriture d'un document dans le stockage privé avec calcul d'empreinte SHA-256 exacte, lecture par flux `Readable` et suppression compensatoire.

### Suite 3 : Administration & Workflow Académique (`test/administration.test.ts`)

- Validation d'une décision `VALIDE` sans motif requis.
- Validation d'une décision `REJETE` avec motif motivé (>= 5 caractères).
- Rejet d'une décision `REJETE` sans motif ou avec motif trop court (< 5 caractères).
- Rejet d'un statut non répertorié.
- Application des valeurs par défaut pour la pagination (`page=1`, `limit=20`).
- Validation d'une recherche avec filtres de statut et de filière.
- Rejet d'une pagination excessive (`limit > 100`).
- Validation des transitions autorisées de la machine à états (`EN_ATTENTE` -> `VALIDE` / `REJETE`, `VALIDE` -> `REJETE`, `REJETE` -> `VALIDE` / `EN_ATTENTE`).

---

## 3. Commandes d'Exécution

```bash
# Exécution de l'ensemble de la suite de tests automatisée
pnpm test

# Contrôle du typage strict TypeScript
pnpm typecheck

# Compilation des bundles de production
pnpm build

# Vérification du formatage du code
pnpm format:check
```

---

## 4. Critères de Réussite (Definition of Done)

1. **Zéro échec** sur l'ensemble de la suite de tests (100% de succès).
2. **Zéro erreur de compilation** TypeScript avec les drapeaux stricts activés.
3. **Zéro violation de style** détectée par Prettier.

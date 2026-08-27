# Guide d'Utilisation & de Démonstration — ISTM-Bukavu

Bienvenue sur la plateforme web officielle d'inscription et de gestion des admissions de l'**Institut Supérieur des Techniques Médicales de Bukavu (ISTM-Bukavu)**.

Ce guide présente l'architecture, les fonctionnalités publiques, le back-office d'administration académique, les identifiants de test ainsi que les instructions de démarrage et de déploiement sur GitHub.

---

## 1. Vue d'Ensemble & Architecture

La solution est construite selon une architecture monorepo moderne, sécurisée et strictement typée en TypeScript :

```text
├── apps/
│   ├── api/                 # Backend NestJS (REST API /api/v1, Auth Argon2id, RBAC, Audit, Prisma)
│   └── web/                 # Frontend React 18, Vite, TailwindCSS (SPA réactive Desktop, Tablette, Mobile)
├── packages/
│   ├── api-contracts/       # Types TypeScript partagés (DTOs, résultats, statuts)
│   ├── validation/          # Schémas de validation stricts Zod
│   └── config/              # Constantes et configuration partagée
├── docs/                    # Spécification API, Runbook, Sécurité, Plan de tests
├── infra/backup/            # Scripts PowerShell et Bash de sauvegarde/restauration PostgreSQL avec SHA-256
└── storage/private_uploads/ # Coffre-fort privé des pièces justificatives (isolé hors racine web)
```

---

## 2. Parcours Candidat (Espace Public)

### A. Navigation & Découverte
- **Accueil (`/`)** : Présentation institutionnelle, statistiques, atouts, démarches en 4 étapes et filières d'excellence.
- **Filières & Offre LMD (`/filieres`)** : Catalogue des départements médicaux (Sciences Infirmières, Sage-Femme, Techniques de Laboratoire, Santé Publique, Nutrition et Diététique) avec filtre dynamique.
- **Conditions d'Admission (`/admission`)** : Critères d'éligibilité, calendrier des inscriptions et pièces justificatives exigées.
- **À Propos (`/a-propos`)** : Histoire, mission, corps professoral et accréditations ministérielles.

### B. Formulaire d'Inscription Multi-étapes (`/inscription`)
Le dépôt de candidature se déroule en **6 étapes guidées** avec sauvegarde automatique de l'avancement :
1. **Étape 1 : Identité & Origine** : État civil complet, lieu et date de naissance, adresse de résidence.
2. **Étape 2 : Parcours Scolaire & Choix** : École de provenance, option secondaire, pourcentage Exetat ($\ge 50\%$), premier choix prioritaire de filière et niveau, second choix facultatif.
3. **Étape 3 : Filiation & Contact d'Urgence** : Noms et professions des parents, désignation obligatoire d'une personne de référence/tuteur avec téléphone.
4. **Étape 4 : Coordonnées & Motivation** : Adresse email personnelle, téléphone (WhatsApp), adresse actuelle et lettre de motivation (optionnelle).
5. **Étape 5 : Pièces Justificatives (Sécurisées)** :
   - *Diplôme ou Attestation d'Exetat* (PDF/JPG/PNG max 5 Mo) — **Obligatoire**
   - *Pièce d'Identité* (PDF/JPG/PNG max 5 Mo) — **Obligatoire**
   - *Photo Passeport récente* (JPG/PNG max 2 Mo) — **Obligatoire**
   - *Document Complémentaire* (PDF/JPG/PNG max 5 Mo) — **Facultatif**
   - *Sécurité renforcée* : Chaque fichier est inspecté au niveau binaire (**Magic Bytes**). Tout script ou exécutable déguisé est automatiquement bloqué.
6. **Étape 6 : Récapitulatif & Déclaration sur l'honneur** : Synthèse complète des informations saisies, possibilité de modifier chaque bloc en 1 clic, case d'engagement sur l'honneur et soumission finale.
7. **Écran de Succès** : Délivrance immédiate du code de suivi unique (ex: `ISTM-2026-XXXXXX`) avec bouton de copie et impression du récépissé.

### C. Suivi de Candidature en Temps Réel (`/suivi`)
- Le candidat renseigne son code de suivi officiel.
- Consultation immédiate du statut : **En attente** (ambre), **Validée** (émeraude) ou **Rejetée** (rouge avec affichage du motif officiel).
- **Confidentialité absolue** : Aucune donnée personnelle (nom, email, téléphone, documents) n'est exposée sur la route publique.

---

## 3. Espace Administration & Commission Académique

### A. Accès Sécurisé (`/admin/login`)
- Authentification protégée par **Argon2id** (64 Mo de RAM, 3 itérations, 4 threads).
- Session serveur avec jetons opaques hachés en **SHA-256** et cookies sécurisés `HttpOnly`, `SameSite=Lax`.
- Contrôle d'accès basé sur les rôles (**RBAC**) : `SUPER_ADMIN` et `AGENT_ACADEMIQUE`.

### B. Tableau de Bord Institutionnel (`/admin`)
- **4 Cartes KPI** : Total candidatures, En attente, Validées, Rejetées.
- **Répartition par Filière** : Volumes et pourcentages avec barres de progression graphiques.
- **Jauge de Parité de Genre** : Ratio Hommes / Femmes visualisé en temps réel.
- **Soumissions Récentes** : Tableau interactif avec accès rapide aux 8 derniers dossiers.

### C. Gestion des Candidatures (`/admin/candidatures`)
- Recherche instantanée multi-critères (par nom, prénom, email ou code de suivi).
- Filtres combinés par **Statut** (`EN_ATTENTE`, `VALIDE`, `REJETE`) et par **Filière**.
- Tableau ordonnancé avec pagination responsive (`Page X sur Y`).

### D. Examen Approfondi & Décision (`/admin/candidatures/:id`)
- Fiche détaillée du candidat structurée en 4 blocs :
  1. État Civil & Résidence
  2. Parcours Scolaire & Choix de Filière
  3. Filiation & Référent d'Urgence
  4. Coordonnées & Motivation
- **Coffre-fort Documentaire** : Téléchargement direct et streaming sécurisé des pièces justificatives avec en-têtes durcis (`nosniff`, `attachment`, `private`).
- **Prise de Décision Académique** (Bouton "Prendre une décision") :
  - Validation du dossier.
  - Rejet motivé avec **saisie obligatoire d'un motif précis** ($\ge 5$ caractères) communiqué au candidat.
  - Historisation automatique et traçabilité immuable dans `AuditLog`.

---

## 4. Données et Identifiants de Démonstration

### Comptes Administrateurs de Test
| Rôle | Adresse Email | Mot de Passe | Périmètre |
|---|---|---|---|
| **Super Administrateur** | `admin@istm-bukavu.ac.cd` | `ISTM@Admin2024!` | Accès complet, administration, référentiels |
| **Agent Académique** | `agent@istm-bukavu.ac.cd` | `ISTM@Agent2024!` | Examen des dossiers, validation/rejet, documents |

### Codes de Suivi de Test (pour `/suivi`)
| Code de Suivi | Candidat Démo | Filière | Statut Actuel | Motif si Rejeté |
|---|---|---|---|---|
| `ISTM-2026-DEMO01` | Patrick KABILA | Sciences Infirmières (L1) | **VALIDE** | — |
| `ISTM-2026-DEMO02` | Aline NABINTU | Sage-Femme (L1) | **VALIDE** | — |
| `ISTM-2026-DEMO03` | Justin MUGISHO | Techniques de Labo (G1) | **EN_ATTENTE** | En attente de décision |
| `ISTM-2026-DEMO04` | Espérance ZAWADI | Nutrition & Diététique (L1) | **EN_ATTENTE** | En attente de décision |
| `ISTM-2026-DEMO05` | Serge KASEREKA | Techniques de Labo (G1) | **REJETE** | *"Pourcentage Exetat insuffisant (48%) : seuil minimal 50%"* |
| `ISTM-2026-DEMO06` | Chantal FEZA | Santé Publique (L1) | **REJETE** | *"Dossier administratif incomplet : attestation non homologuée"* |

---

## 5. Démarrage Rapide du Projet

### Démarrage en Mode Développement
Pour lancer simultanément le backend NestJS et le frontend Vite :
```bash
# Depuis la racine du projet d:\Ruboto
pnpm dev
```
- **Site Public & Candidature** : [http://localhost:5173](http://localhost:5173)
- **Espace Administration** : [http://localhost:5173/admin](http://localhost:5173/admin)
- **API REST Backend** : [http://localhost:3000/api/v1](http://localhost:3000/api/v1)
- **Sonde de Santé** : [http://localhost:3000/api/v1/health/live](http://localhost:3000/api/v1/health/live)

### Exécution des Tests Automatisés
```bash
# Exécution de l'ensemble des 33 tests unitaires et d'intégration
pnpm test

# Contrôle TypeScript strict sur tous les packages
pnpm typecheck

# Compilation des bundles de production
pnpm build

# Contrôle de style Prettier
pnpm format:check
```

---

## 6. Sauvegardes & Restauration de la Base de Données

Les scripts sont situés dans `infra/backup/` :
```powershell
# Exécuter une sauvegarde complète avec empreinte SHA-256
.\infra\backup\backup.ps1 -BackupDir "./backups" -RetentionDays 14

# Restaurer une archive avec vérification d'intégrité
.\infra\backup\restore.ps1 -BackupFile "./backups/istm_bukavu_db_XXXXXXXX_XXXXXX.sql"
```

---

## 7. Instructions pour Publier sur GitHub

> [!NOTE]
> **Réponse à votre question :**
> Oui, vous devez d'abord créer un dépôt vide sur votre compte GitHub (car l'outil de ligne de commande `gh` n'est pas installé sur votre machine). Ensuite, vous n'aurez qu'à exécuter les commandes ci-dessous.

### Étape 1 : Créer le dépôt sur GitHub
1. Connectez-vous sur [https://github.com](https://github.com).
2. Cliquez sur le bouton vert **"New"** (ou allez sur [https://github.com/new](https://github.com/new)).
3. Nommez votre dépôt, par exemple : `istm-bukavu` ou `Ruboto`.
4. Laissez le dépôt en **Public** ou **Private** selon votre préférence.
5. **IMPORTANT** : Ne cochez **PAS** *"Add a README file"*, *"Add .gitignore"* ou *"Choose a license"* (votre projet local contient déjà tout cela).
6. Cliquez sur **"Create repository"**.

### Étape 2 : Initialiser et Pousser depuis votre terminal
Dans votre terminal PowerShell à la racine `d:\Ruboto`, exécutez les commandes suivantes :

```powershell
# 1. Initialiser git dans le projet
git init

# 2. Renommer la branche principale en main
git branch -M main

# 3. Ajouter tous les fichiers du projet
git add .

# 4. Créer le premier commit institutionnel
git commit -m "feat: plateforme d'admission ISTM-Bukavu complète (Phases 0 à 8)"

# 5. Lier votre dépôt GitHub (remplacez VOTRE_PSEUDO et VOTRE_DEPOT par les vôtres)
# Si vous utilisez HTTPS :
git remote add origin https://github.com/VOTRE_PSEUDO/istm-bukavu.git
# OU si vous utilisez SSH :
git remote add origin git@github.com:VOTRE_PSEUDO/istm-bukavu.git

# 6. Pousser le code sur GitHub
git push -u origin main
```

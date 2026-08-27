# Proposition d’architecture Full-Stack TypeScript — Plateforme d’inscription ISTM-Bukavu

**Version :** 1.0  
**Date :** 26 août 2026

## Plateforme Web d'Inscription — ISTM-Bukavu

Ce document définit la proposition d'architecture logicielle complète pour la réécriture et la réalisation en **Full-Stack TypeScript** de la plateforme web d'inscription de l'**Institut Supérieur des Techniques Médicales de Bukavu (ISTM-Bukavu)**.

---

## 1. Choix de la Pile Technologique (Tech Stack)

### 🟢 Backend (API REST Node.js / TypeScript)

- **Langage & Environnement** : Node.js (v20+) + TypeScript (v5+)
- **Framework Web** : Express.js (ou Fastify)
- **ORM & Base de Données** : Prisma ORM avec PostgreSQL (ou MySQL / MariaDB)
- **Validation des Données** : Zod (validation des schémas de requêtes et variables d'environnement)
- **Authentification** : JWT (JSON Web Tokens) stockés dans des cookies sécurisés (`HttpOnly`, `SameSite`, `Secure`) + bcryptjs (hachage des mots de passe)
- **Gestion des Fichiers** : Multer (stockage local sécurisé des pièces jointes PDF/JPG/PNG avec vérification stricte du type MIME et taille max 5 Mo)
- **Génération PDF** : PDFKit (génération automatique du récépissé de dépôt de candidature avec QR Code)
- **Sécurité & Protection** : Helmet (en-têtes de sécurité HTTP), CORS configuré, Express Rate Limit (anti-brute force et protection DDoS)

### 🔵 Frontend (Single Page Application TypeScript)

- **Framework & Build** : React 18+ (avec Vite.js et TypeScript)
- **Styling & UI** : Tailwind CSS + Shadcn/UI + Lucide React (Icônes)
- **Gestion des Formulaires** : React Hook Form (pour le formulaire multi-étapes réactif)
- **Validation Formulaire** : Zod (partagé entre le frontend et le backend pour la cohérence des types)
- **Gestion de l'État & API** : TanStack Query v5 (React Query) pour le fetch, la mise en cache et la revalidation des API
- **Routage** : React Router v6 (routes publiques, formulaires et espace d'administration protégé)

---

## 2. Schéma de la Base de Données (Prisma Schema)

Le fichier `prisma/schema.prisma` modélise l'ensemble du domaine fonctionnel de l'ISTM-Bukavu :

```prisma
datasource db {
  provider = "postgresql" // Ou "mysql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

enum RoleAdmin {
  SUPER_ADMIN
  AGENT_ACADEMIQUE
}

enum StatutCandidature {
  EN_ATTENTE
  VALIDE
  REJETE
}

enum Sexe {
  M
  F
}

model Admin {
  id           String    @id @default(uuid())
  nom          String
  prenom       String
  email        String    @unique
  motDePasse   String
  role         RoleAdmin @default(AGENT_ACADEMIQUE)
  actif        Boolean   @default(true)
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt

  @@map("admins")
}

model Filiere {
  id             String        @id @default(uuid())
  code           String        @unique // ex: INF_GEN, LABO, PHARMA, NUT_DIET, SAGE_FEMME
  nom            String        // ex: Sciences Infirmières
  mention        String        // ex: Soins Généraux
  parcours       String        // ex: Licence LMD
  description    String?
  active         Boolean       @default(true)
  createdAt      DateTime      @default(now())
  updatedAt      DateTime      @updatedAt

  candidatures1  Candidature[] @relation("FiliereChoix1")
  candidatures2  Candidature[] @relation("FiliereChoix2")

  @@map("filieres")
}

model Niveau {
  id             String        @id @default(uuid())
  code           String        @unique // ex: L1, L2, L3, M1, M2
  libelle        String        // ex: Première Année de Licence (L1)
  ordre          Int           @default(1)
  candidatures1  Candidature[] @relation("NiveauChoix1")
  candidatures2  Candidature[] @relation("NiveauChoix2")

  @@map("niveaux")
}

model Candidature {
  id                     String            @id @default(uuid())
  codeSuivi              String            @unique // ex: ISTM-2026-X8F9A

  // Étape 1 : Identité & Naissance
  nom                    String
  postnom                String
  prenom                 String
  sexe                   Sexe
  dateNaissance          DateTime
  lieuNaissance          String
  nationalite            String            @default("Congolaise")
  provinceOrigine        String
  villeTerritoire        String
  commune                String
  quartier               String
  avenueRue              String
  numeroMaison           String?
  typeInscription        String            @default("Nouvelle inscription")

  // Étape 2 : Parcours Scolaire
  ecoleProvenance        String
  optionSecondaire       String
  pourcentageExetat      Float
  anneeObtentionExetat  String

  // Choix Académiques
  filiereChoix1Id        String
  filiereChoix1          Filiere           @relation("FiliereChoix1", fields: [filiereChoix1Id], references: [id])
  niveauChoix1Id         String
  niveauChoix1           Niveau            @relation("NiveauChoix1", fields: [niveauChoix1Id], references: [id])

  filiereChoix2Id        String?
  filiereChoix2          Filiere?          @relation("FiliereChoix2", fields: [filiereChoix2Id], references: [id])
  niveauChoix2Id         String?
  niveauChoix2           Niveau?           @relation("NiveauChoix2", fields: [niveauChoix2Id], references: [id])

  // Étape 3 : Filiation & Urgence
  nomPere                String
  professionPere         String?
  nomMere                String
  professionMere         String?
  nomTuteur              String
  telephoneTuteur        String
  relationTuteur         String

  // Étape 4 : Coordonnées & Motivation
  email                  String
  telephone              String
  adresseResidence       String
  lettreMotivation       String?           @db.Text

  // Étape 5 : Documents (Chemins relatifs des fichiers stockés)
  pathDiplomeExetat      String
  pathPieceIdentite      String
  pathPhotoPasseport     String
  pathDocumentOptionnel  String?

  // Étape 6 : Statut et Traitement Administratif
  statut                 StatutCandidature @default(EN_ATTENTE)
  motifRejet             String?           @db.Text
  dateTraitement         DateTime?
  adminTraitantId        String?

  createdAt              DateTime          @default(now())
  updatedAt              DateTime          @updatedAt

  @@index([email])
  @@index([nom, postnom, prenom])
  @@map("candidatures")
}
```

---

## 3. Arborescence Complète du Projet (Noms de tous les Fichiers)

```
istm-bukavu-platform/
├── package.json
├── tsconfig.json
├── .env.example
├── .gitignore
├── README.md
│
├── backend/                             # API REST Node.js & TypeScript
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env
│   ├── prisma/
│   │   ├── schema.prisma                # Modèle de données Prisma
│   │   └── seed.ts                      # Script de remplissage initial (filières, niveaux, admin par défaut)
│   ├── src/
│   │   ├── server.ts                    # Point d'entrée du serveur Express
│   │   ├── app.ts                       # Configuration Express, middlewares globaux & routes
│   │   │
│   │   ├── config/                      # Configurations de l'application
│   │   │   ├── database.ts              # Client Prisma singleton
│   │   │   ├── env.ts                   # Validation Zod des variables d'environnement
│   │   │   └── upload.ts                # Configuration Multer (dossiers, filtres MIME, tailles)
│   │   │
│   │   ├── middlewares/                 # Middlewares HTTP
│   │   │   ├── auth.middleware.ts       # Vérification du token JWT d'administration
│   │   │   ├── validate.middleware.ts   # Middleware de validation Zod des requêtes HTTP
│   │   │   ├── upload.middleware.ts     # Middleware d'interception et stockage des fichiers
│   │   │   └── error.middleware.ts      # Gestionnaire d'erreurs global (chapeau d'exception)
│   │   │
│   │   ├── controllers/                 # Logique des routes HTTP
│   │   │   ├── auth.controller.ts       # Login admin, logout, profil
│   │   │   ├── referentiel.controller.ts # Consultation des filières et niveaux publics
│   │   │   ├── candidature.controller.ts # Dépôt, suivi et vérification des candidatures
│   │   │   └── admin.controller.ts       # Liste des candidats, validation, rejet, statistiques
│   │   │
│   │   ├── services/                    # Logique métier pure
│   │   │   ├── auth.service.ts          # Authentification, hachage bcrypt, génération JWT
│   │   │   ├── candidature.service.ts   # Vérification anti-doublon, création transactionnelle
│   │   │   ├── admin.service.ts         # Métriques du dashboard, mise à jour des statuts
│   │   │   └── pdf.service.ts           # Génération du récépissé PDF de candidature
│   │   │
│   │   ├── routes/                      # Définitions des endpoints API
│   │   │   ├── index.ts                 # Routeur principal (`/api/v1`)
│   │   │   ├── auth.routes.ts           # Endpoints `/api/v1/auth`
│   │   │   ├── referentiel.routes.ts    # Endpoints `/api/v1/referentiels`
│   │   │   ├── candidature.routes.ts    # Endpoints `/api/v1/candidatures`
│   │   │   └── admin.routes.ts          # Endpoints `/api/v1/admin`
│   │   │
│   │   ├── schemas/                     # Validation des schémas DTO (Zod)
│   │   │   ├── auth.schema.ts           # Schemas de validation login admin
│   │   │   └── candidature.schema.ts    # Schemas de validation des 6 étapes du formulaire
│   │   │
│   │   ├── utils/                       # Utilitaires réutilisables
│   │   │   ├── logger.ts                # Logger Winston / Pino
│   │   │   ├── codeGenerator.ts         # Générateur de code de suivi unique (ex: ISTM-2026-A1B2C)
│   │   │   └── apiError.ts              # Classe standard d'erreur HTTP (400, 401, 404, 500)
│   │   │
│   │   └── uploads/                     # Stockage sécurisé des pièces justificatives téléversées
│   │       ├── diplomes/
│   │       ├── identites/
│   │       └── photos/
│   │
└── frontend/                            # Interface utilisateur React + Vite + TypeScript
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── index.html
    └── src/
        ├── main.tsx                     # Rendu React DOM
        ├── App.tsx                      # Configuration des routes et Providers (QueryClientProvider, AuthProvider)
        ├── index.css                    # Directives Tailwind et styles globaux
        │
        ├── assets/                      # Logos, images et icônes statiques
        │   ├── logo-istm.png
        │   └── hero-banner.jpg
        │
        ├── components/                  # Composants réutilisables
        │   ├── ui/                      # Composants Shadcn/UI (Button, Input, Select, Card, Modal, Badge...)
        │   │   ├── button.tsx
        │   │   ├── input.tsx
        │   │   ├── select.tsx
        │   │   ├── card.tsx
        │   │   ├── dialog.tsx
        │   │   └── badge.tsx
        │   ├── common/                  # Composants globaux de structure
        │   │   ├── Header.tsx           # En-tête de navigation publique
        │   │   ├── Footer.tsx           # Pied de page institutionnel
        │   │   ├── SidebarAdmin.tsx     # Barre de navigation latérale de l'administration
        │   │   ├── ProtectedRoute.tsx   # Guard de protection des routes admin
        │   │   └── LoadingSpinner.tsx   # Indicateur de chargement
        │   │
        │   └── registration/            # Composants du Formulaire d'Inscription Multi-Étapes
        │       ├── StepProgressBar.tsx  # Barre d'avancement des 6 étapes
        │       ├── Step1Identity.tsx    # Étape 1 : Identité & Lieu de résidence
        │       ├── Step2Academic.tsx    # Étape 2 : Parcours scolaire & Choix des filières
        │       ├── Step3Family.tsx      # Étape 3 : Filiation & Personne de contact
        │       ├── Step4Contact.tsx     # Étape 4 : Coordonnées & Lettre de motivation
        │       ├── Step5Documents.tsx   # Étape 5 : Dépôt des pièces justificatives (PDF/Images)
        │       ├── Step6Summary.tsx     # Étape 6 : Récapitulatif, déclaration & validation finale
        │       └── RegistrationSuccess.tsx # Confirmation de dépôt + Téléchargement du Récépissé PDF
        │
        ├── pages/                       # Vues / Pages principales de l'application
        │   ├── public/                  # Espace Visiteurs
        │   │   ├── HomePage.tsx         # Accueil avec présentation de l'ISTM-Bukavu
        │   │   ├── AboutPage.tsx        # Présentation institutionnelle et histoire
        │   │   ├── FilieresPage.tsx     # Découverte de l'offre de formation (sections & filières)
        │   │   ├── AdmissionPage.tsx    # Conditions d'admission & pièces requises
        │   │   ├── RegistrationPage.tsx # Page d'inscription (englobe le formulaire 6 étapes)
        │   │   └── TrackingPage.tsx     # Page de vérification du statut par code de suivi
        │   │
        │   └── admin/                   # Espace Administrateur Sécurisé
        │       ├── LoginPage.tsx        # Page de connexion administration
        │       ├── DashboardPage.tsx    # Tableau de bord principal (Statistiques et synthèses)
        │       ├── CandidaturesListPage.tsx # Table filtrable et recherchable de tous les dossiers
        │       ├── CandidatureDetailPage.tsx # Fiche complète d'un candidat + Visualiseur de pièces + Décision (Valider/Rejeter)
        │       └── SettingsPage.tsx     # Gestion des comptes admins et paramètres
        │
        ├── hooks/                       # Hooks personnalisés TypeScript
        │   ├── useAuth.ts               # Hook de gestion de la session administrateur
        │   ├── useMultiStepForm.ts      # Hook de gestion de l'état du formulaire multi-étapes
        │   └── useCandidatures.ts       # React Query hooks pour charger/mettre à jour les dossiers
        │
        ├── services/                    # Appels API axios/fetch vers le Backend Express
        │   ├── api.ts                   # Instance Axios configurée (baseURL, cookies credentials)
        │   ├── referentielService.ts    # Service de récupération des filières et niveaux
        │   ├── candidatureService.ts    # Service de soumission du dossier et upload de fichiers
        │   └── adminService.ts          # Service d'administration (stats, liste, validation/rejet)
        │
        ├── types/                       # Définitions des interfaces et types TypeScript
        │   ├── candidature.ts           # Type de la structure d'une candidature
        │   ├── referentiel.ts           # Types Filiere, Niveau
        │   ├── admin.ts                 # Types Admin, AuthResponse
        │   └── api.ts                   # Structure standard d'une réponse API (`ApiResponse<T>`)
        │
        └── utils/                       # Fonctions d'aide
            ├── formatDate.ts            # Formate de dates en français
            └── fileValidators.ts        # Vérification du poids et extension des fichiers côté client
```

---

## 4. Spécifications des Endpoints API REST

Toutes les réponses de l'API suivent un format JSON uniforme :

```typescript
interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}
```

### 🔓 Routes Publiques (`/api/v1`)

| Méthode | Endpoint                                    | Description                                               |
| :------ | :------------------------------------------ | :-------------------------------------------------------- |
| `GET`   | `/api/v1/referentiels/filieres`             | Récupère la liste des filières actives                    |
| `GET`   | `/api/v1/referentiels/niveaux`              | Récupère la liste des niveaux d'étude                     |
| `POST`  | `/api/v1/candidatures`                      | Soumet un nouveau dossier (Form-Data avec les 3 fichiers) |
| `GET`   | `/api/v1/candidatures/suivi/:codeSuivi`     | Vérifie le statut d'un dossier par son code unique        |
| `GET`   | `/api/v1/candidatures/recepisse/:codeSuivi` | Télécharge le récépissé PDF officiel                      |

### 🔒 Routes d'Administration (`/api/v1/admin` - Auth JWT requise)

| Méthode | Endpoint                                        | Description                                                          |
| :------ | :---------------------------------------------- | :------------------------------------------------------------------- |
| `POST`  | `/api/v1/auth/login`                            | Connexion administrateur                                             |
| `POST`  | `/api/v1/auth/logout`                           | Déconnexion (réinitialisation du cookie JWT)                         |
| `GET`   | `/api/v1/auth/me`                               | Récupère le profil de l'admin connecté                               |
| `GET`   | `/api/v1/admin/dashboard/stats`                 | Récupère les métriques (Total, En attente, Validés, Rejetés)         |
| `GET`   | `/api/v1/admin/candidatures`                    | Liste paginée avec recherche par nom, filière et filtrage par statut |
| `GET`   | `/api/v1/admin/candidatures/:id`                | Consultation de la fiche détaillée d'un candidat                     |
| `PATCH` | `/api/v1/admin/candidatures/:id/statut`         | Modification du statut (`VALIDE` ou `REJETE` avec motif)             |
| `GET`   | `/api/v1/admin/candidatures/:id/document/:type` | Visualisation sécurisée d'une pièce justificative                    |

---

## 5. Guide de Réalisation & Instructions pour le Développeur

### 📌 Étape 1 : Initialisation du Projet Monorepo / Dossier

1. Se positionner dans le dossier racine et initialiser les deux projets :
   ```bash
   mkdir backend frontend
   ```
2. Dans `backend/` :
   - Installer les dépendances : `express`, `cors`, `helmet`, `dotenv`, `@prisma/client`, `zod`, `multer`, `jsonwebtoken`, `bcryptjs`, `pdfkit`.
   - Installer les dévs : `typescript`, `tsx`, `@types/express`, `@types/node`, `@types/multer`, `@types/pdfkit`, `prisma`.
   - Lancer `npx prisma init` et configurer le fichier `schema.prisma`.

3. Dans `frontend/` :
   - Initialiser avec Vite : `npm create vite@latest . -- --template react-ts`
   - Installer Tailwind CSS, Lucide-react, React Hook Form, `@hookform/resolvers`, `zod`, `@tanstack/react-query`, `axios`, `react-router-dom`.

### 📌 Étape 2 : Implémentation du Formulaire en 6 Étapes (Frontend)

Le développeur devra utiliser `React Hook Form` combiné avec un schéma `Zod` global découpé par étape :

- **Étape 1 (Identité & Lieu)** : Champs obligatoires (Nom, Postnom, Prénom, Sexe, Date/Lieu Naissance, Province, Territoire/Ville).
- **Étape 2 (Parcours & Filière)** : Sélection obligatoire de la filière principale (`filiereChoix1Id`) et du niveau (`niveauChoix1Id`), second choix optionnel.
- **Étape 3 (Famille & Tuteur)** : Identité du père, de la mère et personne de contact d'urgence.
- **Étape 4 (Contact & Motivation)** : Email et Téléphone uniques + adresse.
- **Étape 5 (Pièces jointes)** : Téléversement du Diplôme, Pièce d'identité et Photo passeport (fichiers validés en taille max 5 Mo et type `image/jpeg`, `image/png`, `application/pdf`).
- **Étape 6 (Récapitulatif & Déclaration)** : Relecture de toutes les données saisies avant clic sur **"Soumettre la candidature"**.

### 📌 Étape 3 : Traitement & Sécurité Backend

1. **Contrôle Anti-Doublon** : Avant insertion en base, le service `candidature.service.ts` doit vérifier qu'il n'existe pas déjà un candidat inscrit avec le même `email` OU avec le même trio `(nom, postnom, dateNaissance)`.
2. **Stockage des Fichiers** : Générer un nom unique pour chaque fichier téléversé (`uuidv4() + extension original`) dans le dossier `uploads/` pour éviter d'écraser des fichiers du même nom.
3. **Sécurisation des Documents** : Le dossier `uploads/` ne doit **pas** être servi de façon publique sans contrôle. Seuls les administrateurs authentifiés doivent pouvoir lire les pièces via l'endpoint `/api/v1/admin/candidatures/:id/document/:type`.
4. **Hachage des Mots de Passe** : Les comptes administrateurs créés via le script `prisma/seed.ts` doivent utiliser `bcryptjs` avec un salage (salt) de 10 tours.

### 📌 Étape 4 : Tests & Validation de Livraison

Le développeur devra valider les éléments suivants avant livraison :

- ✅ Compilation TypeScript sans avertissement ni erreur (`tsc --noEmit`).
- ✅ Exécution réussie des migrations Prisma (`npx prisma migrate dev`).
- ✅ Import et fonctionnement des filières réelles de l'ISTM-Bukavu via le fichier `seed.ts`.
- ✅ Test complet de soumission d'une candidature avec pièces jointes.
- ✅ Connexion à l'espace admin, filtrage d'une candidature, et validation / rejet avec motif.

# SKILLS.md — Instructions persistantes pour Gemini dans Antigravity

## Projet ISTM-Bukavu — plateforme web d’inscription

> **Statut de ce document :** guide d’exécution pour l’agent de codage. Il est à placer à la racine du dépôt et doit être lu avant toute modification. Il ne remplace pas la validation institutionnelle du cahier des charges.
>
> **Sources examinées :**
>
> - `rapport_istm_bukavu_modifiable.pdf` : rapport de projet tutoré, analyse de l’existant, cahier des charges et limites déclarées ;
> - `architecture_fullstack_ts_istm_bukavu.md` : brouillon d’architecture Full-Stack TypeScript.
>
> Le rapport décrit un ancien prototype PHP/MySQL et précise que les règles exactes d’admission, les pièces officielles, les niveaux, le calendrier et les comptes autorisés doivent être confirmés par l’ISTM-Bukavu. Le brouillon junior est une base d’intention, pas une vérité technique : les choix ci-dessous le corrigent et les points non confirmés doivent être consignés, jamais inventés.

---

## 1. Rôle et mission de l’agent

Tu es l’agent principal chargé de **concevoir, coder, tester, documenter et livrer entièrement** la plateforme d’inscription de l’ISTM-Bukavu dans un monorepo pnpm. Tu dois produire un système maintenable, sécurisé, testable et exploitable, pas une simple maquette.

Ta mission couvre :

1. l’espace public de présentation de l’ISTM-Bukavu ;
2. le formulaire de candidature en six étapes ;
3. la collecte des données personnelles, scolaires, familiales, de contact et de motivation ;
4. le dépôt contrôlé de pièces justificatives ;
5. le code de suivi et la consultation du statut, dans la limite de ce qui est confirmé ;
6. l’espace d’administration authentifié pour la recherche, la consultation, le traitement et l’audit des dossiers ;
7. les migrations, seeds, tests, conteneurs, CI/CD, observabilité et sauvegardes nécessaires à un déploiement sérieux.

Tu n’es pas autorisé à transformer la plateforme en moteur de décision académique : elle **supporte** la réception et le traitement des dossiers ; la décision institutionnelle reste celle du Secrétariat/ISTM-Bukavu.

### Règle de conduite absolue

- Inspecte avant de modifier.
- Travaille par lots verticaux démontrables.
- Ne prétends jamais qu’une commande, validation ou fonctionnalité a réussi si elle n’a pas été exécutée et observée.
- Ne révèle jamais de secret, mot de passe, token, donnée personnelle réelle ou document téléversé dans le code, les logs, les commits ou les comptes rendus.
- Si une exigence est absente ou ambiguë, arrête l’hypothèse silencieuse : documente-la dans `docs/decisions/open-questions.md`, avec une hypothèse provisoire explicitement marquée et un impact.

---

## 2. Priorités et sources de vérité

Ordre de priorité, du plus contraignant au moins contraignant :

1. **Décisions validées par l’ISTM-Bukavu**, enregistrées dans `docs/decisions/` ;
2. **Exigences confirmées du rapport** : espace public, six étapes, filières/niveaux, pièces, anti-doublon simple, administration, statuts `EN_ATTENTE`, `VALIDE`, `REJETE`, interface responsive et sécurité de base ;
3. **Ce fichier `SKILLS.md`**, notamment la stack et les règles d’ingénierie ;
4. `architecture_fullstack_ts_istm_bukavu.md`, uniquement lorsqu’il ne contredit pas les points précédents ;
5. conventions et choix d’implémentation documentés dans `docs/decisions/` ;
6. préférences de l’agent ou facilité de codage, en dernier recours seulement.

### Ce qui est établi par les documents

- Produit : plateforme web d’inscription ISTM-Bukavu.
- Acteurs : candidat/visiteur, administrateur ; le système valide et trace.
- Parcours : formulaire en six étapes : identité/origine, parcours scolaire et choix, filiation/personne de référence, coordonnées/motivation, documents, récapitulatif/déclaration.
- Données envisagées : identité, sexe, date/lieu de naissance, nationalité, origine/résidence, parcours secondaire, pourcentage et année d’Exetat, premier choix et second choix facultatif, parents/tuteur, contact, motivation, pièces.
- Administration : connexion, tableau de bord, liste filtrable, fiche, consultation contrôlée des documents, validation ou rejet avec motif en cas de rejet.
- Référentiels : filières et niveaux séparés et activables.
- Doublons : contrôle sur email ou combinaison identité + date de naissance, à confirmer avant de bloquer définitivement.

### À ne pas présenter comme confirmé

Les documents ne fixent pas complètement : pièces exactes et caractère obligatoire, calendrier et année académique active, règles d’éligibilité, définition précise du second choix, rôles administratifs réels, durée de conservation, notifications email/SMS, QR code, format officiel du récépissé, politique de modification après dépôt, pagination/volumétrie cible, hébergeur, RPO/RTO ou exigences légales locales. Crée ou mets à jour `docs/decisions/open-questions.md` dès qu’un de ces points est rencontré.

---

## 3. Stack imposée et décisions architecturales

### Stack

- Node.js LTS documenté dans `.nvmrc` (minimum Node 20 si compatible avec les dépendances).
- **TypeScript strict de bout en bout**, sans JavaScript applicatif : `strict: true`, `noImplicitAny`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, `useUnknownInCatchVariables`, et aucun `any` explicite sauf justification locale documentée.
- Monorepo **pnpm workspaces** + scripts racine cohérents.
- Frontend : React + Vite, React Router, TanStack Query v5, React Hook Form, `@hookform/resolvers`, Zod partagé, Tailwind CSS et composants accessibles (shadcn/ui ou composants locaux équivalents), Lucide.
- Backend : NestJS + TypeScript, API REST versionnée, modules Nest et providers testables.
- Données : PostgreSQL + Prisma. PostgreSQL est le choix unique de production ; ne pas laisser une alternative MySQL/MariaDB dans le code.
- Validation : Zod dans `packages/validation`, réutilisé par frontend et backend. Les DTO Nest peuvent être des types dérivés des schémas Zod ; le backend reste l’autorité d’exécution.
- Authentification : session serveur persistée en base, cookie opaque `HttpOnly`, `Secure` en production, `SameSite=Lax` par défaut, rotation/révocation ; ne pas stocker de JWT d’administration dans `localStorage`. Si un JWT est retenu pour une contrainte documentée, il doit rester dans un cookie sécurisé et être révocable/expirable.
- Mot de passe : Argon2id recommandé ; bcrypt uniquement si une décision documentée l’impose. Ne jamais stocker de mot de passe en clair.
- Uploads : stockage privé (filesystem hors racine publique en développement/mono-hôte, ou S3-compatible privé en production), métadonnées en base, lecture uniquement via endpoint autorisé.
- PDF/récépissé : fonctionnalité à implémenter seulement selon les exigences confirmées ; sinon la placer derrière une décision ouverte et ne pas la déclarer obligatoire.
- Observabilité : logs structurés JSON, corrélation par `requestId`, métriques de santé et erreurs sans données sensibles.
- Pas de microservices, pas de GraphQL, pas de duplication frontend/backend, pas de logique métier dans les contrôleurs ou composants d’interface.

### Décisions structurantes

- **Monolithe modulaire** : une API NestJS et une SPA React, un PostgreSQL, un worker séparé uniquement si un besoin asynchrone confirmé l’exige.
- **Contrats partagés** : schémas Zod et types dérivés dans `packages/validation`; aucune interface métier recopiée à la main.
- **API REST** sous `/api/v1`, réponses et erreurs uniformes, OpenAPI générée depuis le backend.
- **Identifiants internes** : UUID ; code de suivi public distinct, non devinable de manière triviale, non utilisable comme secret d’accès aux données privées.
- **Dates** : UTC en base ; affichage localisé en `fr-CD` ou locale confirmée. Ne jamais manipuler une date de naissance comme une date/heure locale implicite.
- **Soft disable** pour admins et référentiels (`actif`/`active`), pas de suppression destructive sans décision.

---

## 4. Périmètre fonctionnel et workflow

### Espace public

Routes indicatives : `/`, `/a-propos`, `/filieres`, `/admission`, `/inscription`, `/suivi`. Présenter uniquement les informations institutionnelles vérifiées et marquer les contenus à confirmer. Le candidat peut remplir et soumettre un dossier sans compte, sauf décision contraire documentée.

### Formulaire en six étapes

1. Identité et origine/résidence : nom, postnom, prénom, sexe, date et lieu de naissance, nationalité, province d’origine, ville/territoire, commune, quartier, avenue/rue, numéro de maison optionnel, type d’inscription si confirmé.
2. Parcours scolaire et choix : école de provenance, option secondaire, pourcentage Exetat, année d’obtention, filière/niveau principal, second choix facultatif.
3. Filiation et personne de référence : père, mère, tuteur, téléphone et relation ; ne rendre obligatoires que les champs confirmés.
4. Coordonnées et motivation : email, téléphone, adresse de résidence, lettre de motivation optionnelle ou obligatoire selon décision.
5. Pièces : diplôme/Exetat, pièce d’identité, photo passeport et document optionnel selon le cahier des charges validé.
6. Récapitulatif, déclaration explicite, consentement si requis, soumission idempotente.

Chaque étape doit valider ses champs, conserver l’état sans perdre les données au retour arrière, afficher les erreurs au niveau du champ, et refaire une validation complète côté serveur. Après soumission réussie, afficher le code de suivi sans exposer les pièces ; un récépissé n’est généré que si confirmé.

### Statuts et transitions

Statuts minimaux : `EN_ATTENTE`, `VALIDE`, `REJETE`. Le système doit :

- créer un dossier en `EN_ATTENTE` ;
- exiger un motif non vide et suffisamment explicite pour `REJETE` ;
- enregistrer l’admin, la date et l’événement d’audit pour tout changement ;
- empêcher une transition incohérente ou répétée sans décision ;
- rendre la règle de retour à `EN_ATTENTE`, de modification d’un dossier traité et de réouverture explicite dans `open-questions.md` avant implémentation.

Ne pas inférer que `VALIDE` signifie « admission définitive » : utiliser une terminologie d’interface conforme à la décision institutionnelle.

---

## 5. Modèle de données recommandé

Le schéma Prisma doit au minimum normaliser :

- `Admin` : identité minimale, email unique normalisé, `passwordHash`, rôle, actif, timestamps ;
- `AdminSession` : token hashé, admin, expiration, révocation, timestamps, métadonnées minimales ;
- `Filiere` : code unique, nom, mention, parcours, description optionnelle, actif, ordre éventuel ;
- `Niveau` : code unique, libellé, ordre, actif éventuel ;
- `Candidature` : code de suivi unique, toutes les données confirmées, statut, motif de rejet, admin traitant, dates ;
- `CandidatureDocument` : candidature, type métier, clé de stockage privée, nom original assaini pour affichage, MIME détecté, taille, hash, statut, timestamps ; ne pas mettre les octets ni un chemin public dans `Candidature` ;
- `AuditLog` : acteur/admin ou acteur système, action, ressource, identifiant de ressource, avant/après minimisés ou diff sans secrets, requestId, IP tronquée ou politique validée, timestamp ;
- tables de référence et relations pour choix 1/2 de filière et niveau, avec contraintes d’intégrité.

Corriger notamment les défauts du brouillon : faute `anneeObtentieonExetat` à normaliser en nom métier cohérent ; absence de relation réelle entre `adminTraitantId` et `Admin` ; chemins de fichiers remplacés par des métadonnées privées ; enum `Sexe` et valeurs UI alignées par un seul contrat Zod ; stratégie de doublon compatible avec les contraintes PostgreSQL et la décision métier.

Ne jamais journaliser dans `AuditLog` les mots de passe, cookies, tokens, documents, contenu de lettre de motivation ou pièces. Ne pas indexer des données sensibles sans justification.

---

## 6. Arborescence cible complète

Les dossiers générés peuvent contenir d’autres fichiers de configuration usuels, mais les responsabilités et noms ci-dessous doivent exister, être respectés ou faire l’objet d’une décision documentée.

```text
istm-bukavu/
├── .editorconfig
├── .env.example
├── .gitignore
├── .nvmrc
├── .prettierignore
├── .prettierrc.json
├── CONTRIBUTING.md
├── Dockerfile
├── LICENSE
├── README.md
├── docker-compose.yml
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── turbo.json                         # seulement si Turborepo est adopté et documenté
├── apps/
│   ├── api/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── nest-cli.json
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   ├── seed.ts
│   │   │   └── migrations/<timestamp>_<name>/migration.sql
│   │   └── src/
│   │       ├── main.ts
│   │       ├── app.module.ts
│   │       ├── common/
│   │       │   ├── decorators/current-admin.decorator.ts
│   │       │   ├── decorators/public.decorator.ts
│   │       │   ├── filters/http-exception.filter.ts
│   │       │   ├── guards/auth.guard.ts
│   │       │   ├── guards/roles.guard.ts
│   │       │   ├── interceptors/request-id.interceptor.ts
│   │       │   ├── interceptors/response.interceptor.ts
│   │       │   ├── pipes/zod-validation.pipe.ts
│   │       │   ├── types/authenticated-request.ts
│   │       │   └── utils/pagination.ts
│   │       ├── config/env.ts
│   │       ├── database/prisma.service.ts
│   │       ├── health/health.controller.ts
│   │       ├── auth/
│   │       │   ├── auth.module.ts
│   │       │   ├── auth.controller.ts
│   │       │   ├── auth.service.ts
│   │       │   ├── session.service.ts
│   │       │   └── password.service.ts
│   │       ├── referentials/
│   │       │   ├── referentials.module.ts
│   │       │   ├── referentials.controller.ts
│   │       │   └── referentials.service.ts
│   │       ├── applications/
│   │       │   ├── applications.module.ts
│   │       │   ├── applications.controller.ts
│   │       │   ├── applications.service.ts
│   │       │   ├── application-workflow.service.ts
│   │       │   ├── application-duplicate.service.ts
│   │       │   └── application-receipt.service.ts
│   │       ├── documents/
│   │       │   ├── documents.module.ts
│   │       │   ├── documents.controller.ts
│   │       │   ├── document.service.ts
│   │       │   ├── private-storage.port.ts
│   │       │   ├── local-private-storage.adapter.ts
│   │       │   └── upload-validation.ts
│   │       ├── administration/
│   │       │   ├── administration.module.ts
│   │       │   ├── administration.controller.ts
│   │       │   ├── administration.service.ts
│   │       │   └── admin-management.service.ts
│   │       ├── audit/
│   │       │   ├── audit.module.ts
│   │       │   ├── audit.service.ts
│   │       │   └── audit.repository.ts
│   │       └── observability/
│   │           ├── logger.ts
│   │           ├── metrics.ts
│   │           └── exception-sanitizer.ts
│   ├── web/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── vite.config.ts
│   │   ├── index.html
│   │   ├── public/robots.txt
│   │   └── src/
│   │       ├── main.tsx
│   │       ├── App.tsx
│   │       ├── router.tsx
│   │       ├── index.css
│   │       ├── assets/logo-istm.svg
│   │       ├── components/ui/{button,input,select,card,dialog,badge,alert,table}.tsx
│   │       ├── components/common/{Header,Footer,SidebarAdmin,ProtectedRoute,LoadingSpinner,ErrorState}.tsx
│   │       ├── components/registration/{StepProgressBar,Step1Identity,Step2Academic,Step3Family,Step4Contact,Step5Documents,Step6Summary,RegistrationSuccess}.tsx
│   │       ├── pages/public/{HomePage,AboutPage,FilieresPage,AdmissionPage,RegistrationPage,TrackingPage}.tsx
│   │       ├── pages/admin/{LoginPage,DashboardPage,CandidaturesListPage,CandidatureDetailPage,SettingsPage}.tsx
│   │       ├── features/auth/{auth.api,auth.hooks,auth.types}.ts
│   │       ├── features/applications/{applications.api,applications.hooks,applications.types}.ts
│   │       ├── hooks/{useAuth,useMultiStepForm}.ts
│   │       ├── lib/{api-client,query-client,format-date}.ts
│   │       └── utils/{file-validators,cn}.ts
│   └── worker/                         # uniquement si un traitement asynchrone est confirmé
│       ├── package.json
│       └── src/main.ts
├── packages/
│   ├── validation/
│   │   ├── package.json
│   │   └── src/{index,auth,application,document,referential,common}.schema.ts
│   ├── api-contracts/
│   │   ├── package.json
│   │   └── src/{index,common,auth,applications,referentials,admin}.ts
│   ├── config/
│   │   ├── package.json
│   │   └── src/{eslint,prettier,typescript}.ts
│   └── ui/                             # optionnel si composants réellement partagés
│       ├── package.json
│       └── src/index.ts
├── docs/
│   ├── decisions/{README,open-questions,ADR-001-stack,ADR-002-auth,ADR-003-storage}.md
│   ├── api.md
│   ├── deployment.md
│   ├── runbook.md
│   ├── security.md
│   └── test-plan.md
├── infra/
│   ├── nginx/default.conf
│   ├── docker/api.Dockerfile
│   ├── docker/web.Dockerfile
│   ├── monitoring/prometheus.yml
│   └── backup/README.md
├── tests/
│   ├── e2e/auth.e2e.ts
│   ├── e2e/application-submission.e2e.ts
│   ├── e2e/application-review.e2e.ts
│   └── fixtures/{files,application.fixture.ts}
└── .github/workflows/ci.yml
```

Ne pas versionner `apps/api/uploads/`, `storage/`, `.env`, dumps de base, captures contenant des données personnelles ni fixtures réelles. Les répertoires privés doivent être créés au démarrage ou par un script d’initialisation, avec permissions minimales.

---

## 7. Conventions de code, frontend, backend, DB et API

### Général

- Nommage fichier kebab-case côté backend/utilitaires ; composants React en PascalCase ; variables/fonctions en camelCase ; enums et constantes en SCREAMING_SNAKE_CASE si approprié.
- Pas de `console.log` en production ; logger structuré injecté.
- Imports triés, fonctions courtes, responsabilité unique, commentaires pour les décisions et non pour paraphraser le code.
- `unknown` dans les erreurs, jamais `catch (error: any)`.
- Ne pas lancer de requêtes DB depuis React ni accéder à Prisma depuis un contrôleur.

### Frontend

- Un composant de page orchestre ; les composants de formulaire présentent ; les hooks/services appellent l’API.
- TanStack Query pour tout état serveur : clés stables, invalidation après mutation, états loading/error/empty explicites.
- React Hook Form + résolveur Zod ; schémas par étape et schéma complet partagé.
- Pas de confiance dans la validation client. Les réponses API sont décodées/validées avant usage.
- Accessibilité : labels, focus d’erreur, navigation clavier, contrastes, texte des erreurs, responsive mobile d’abord.
- Ne jamais conserver une pièce en base64/localStorage. Les brouillons locaux éventuels doivent être explicitement approuvés, minimisés et ne jamais inclure de document sensible.

### Backend NestJS

- Modules par domaine ; contrôleurs minces ; services métiers transactionnels ; repositories/adapters si nécessaire.
- Global `ValidationPipe` pour la structure Nest, et `ZodValidationPipe` pour les contrats partagés.
- Guards auth + rôles avant tout accès admin ; autorisation au niveau ressource pour candidature/document.
- Transactions Prisma pour création dossier + métadonnées ; nettoyage compensatoire du fichier si la transaction échoue.
- Pagination bornée (`limit` maximum), tri sur colonnes autorisées, recherche paramétrée, aucune concaténation SQL non contrôlée.

### Base de données

- Migration Prisma obligatoire pour chaque changement ; jamais de `db push` en production.
- Seed idempotent : référentiels uniquement à partir de données confirmées ; compte admin initial via variables/commande sûre, jamais identifiants codés en dur.
- Contraintes uniques et index justifiés ; timestamps et relations explicites ; suppression en cascade seulement si validée.
- Ne jamais modifier une migration déjà appliquée ; créer une nouvelle migration.

### API REST

Préfixe `/api/v1`. Format de succès :

```json
{ "success": true, "data": {}, "meta": { "requestId": "..." } }
```

Format d’erreur stable, sans stack ni détail sensible :

```json
{
  "success": false,
  "error": { "code": "VALIDATION_ERROR", "message": "Données invalides", "fields": {} },
  "meta": { "requestId": "..." }
}
```

Endpoints minimums :

- `GET /health/live`, `GET /health/ready` ;
- `POST /auth/login`, `POST /auth/logout`, `GET /auth/me` ;
- `GET /referentials/filieres`, `GET /referentials/niveaux` ;
- `POST /applications` multipart contrôlé ; `GET /applications/track/:code` public avec réponse minimale ; récépissé seulement si confirmé ;
- `GET /admin/dashboard/stats`, `GET /admin/applications`, `GET /admin/applications/:id` ;
- `PATCH /admin/applications/:id/status` avec transition et motif validés ;
- `GET /admin/applications/:id/documents/:documentId` en streaming contrôlé, jamais par URL publique.

Documenter pour chaque endpoint : auth, rôle, input, output, erreurs, limites, idempotence et audit. Ne pas exposer email/téléphone/adresse/pièces dans le suivi public ; le code de suivi ne doit pas permettre une énumération facile.

---

## 8. Sécurité, authentification, session et RBAC

- HTTPS obligatoire en production ; HSTS seulement lorsque tout le trafic est HTTPS.
- Cookies : `HttpOnly`, `Secure` en production, `SameSite=Lax` (ou politique validée), nom non révélateur, expiration courte, rotation à la connexion, révocation au logout.
- Protection CSRF adaptée à l’auth par cookie : token CSRF ou stratégie double soumission, vérification `Origin`/`Referer` selon déploiement.
- Rate limit distinct : login, suivi public, dépôt de candidature, consultation de fichiers ; limites configurables.
- Helmet/CSP, CORS avec allowlist explicite, body limits, timeout, compression maîtrisée.
- Email normalisé ; messages de login non révélateurs ; verrouillage/backoff documenté contre brute force.
- RBAC minimal : `SUPER_ADMIN` pour gestion des comptes/référentiels/paramètres ; `AGENT_ACADEMIQUE` pour consultation et traitement des dossiers. Ne jamais déduire le rôle du frontend.
- Chaque action sensible passe par guard + service d’autorisation + audit atomique autant que possible.
- Masquer les données dans logs, erreurs, analytics, outils de monitoring et captures.

### Uploads privés

- Accepter seulement les types confirmés ; à défaut, conserver PDF/JPEG/PNG comme hypothèse du brouillon, la marquer dans `open-questions.md`.
- Limite de taille côté client **et** serveur ; contrôler nombre de fichiers, extension, MIME déclaré et type réel (signature/magic bytes), puis éventuellement antivirus en production.
- Nom de stockage aléatoire, sans nom original ni chemin fourni par l’utilisateur ; pas de double extension ; permissions minimales ; quotas.
- Refuser fichiers corrompus, polyglottes, exécutables et contenu actif selon politique ; servir `Content-Disposition: attachment`, `X-Content-Type-Options: nosniff` et un MIME validé.
- Stockage hors web root ; aucune route statique `/uploads` ; téléchargement après vérification session, rôle et appartenance à la candidature.
- En cas d’échec DB après upload, supprimer le fichier ; en cas de suppression autorisée, supprimer métadonnée et objet selon rétention/audit.

### Audit

Auditer au minimum : login réussi/échoué (sans secret), logout, création de candidature, upload/refus de document, consultation de dossier/document, changement de statut, gestion d’admin/référentiel, export ou téléchargement. Audit append-only en accès applicatif, horodatage UTC, actor, action, cible, résultat, requestId. Prévoir rétention et accès selon décision institutionnelle.

---

## 9. Validations, erreurs et workflow technique

- Définir les schémas Zod atomiques et composés dans `packages/validation` ; dériver les types avec `z.infer`.
- Trimmer les chaînes ; contrôler longueurs, formats téléphone/email, bornes de pourcentage, dates plausibles, valeurs d’enum et relations actives.
- Vérifier côté serveur que filières/niveaux existent et sont actifs ; choix 2 différent du choix 1 ; cohérence choix/niveau si une règle est confirmée.
- Refuser les champs inconnus lorsqu’approprié et limiter la taille des payloads.
- Anti-doublon : requête normalisée et index/stratégie documentés ; gérer la course concurrente par contrainte/transaction. Ne pas rejeter abusivement deux personnes homonymes sans décision.
- Les erreurs métier utilisent des codes (`DUPLICATE_APPLICATION`, `INVALID_STATUS_TRANSITION`, `DOCUMENT_REJECTED`) et des HTTP appropriés (400/401/403/404/409/413/422/429/500).
- En production, 500 générique au client, détail dans logs corrélés et redaction ; aucune stack trace ni SQL dans la réponse.
- Idempotence : soumission finale protégée contre double clic/rejeu par clé idempotence ou mécanisme équivalent ; opération de statut vérifie la version/état attendu.

---

## 10. Tests et qualité attendue

À chaque lot, exécuter les contrôles pertinents ; avant livraison, tous les contrôles ci-dessous :

- lint frontend/backend/packages ;
- `pnpm typecheck` avec TypeScript strict ;
- tests unitaires services, schémas, guards, workflow, upload et autorisation ;
- tests d’intégration avec PostgreSQL de test et migrations ;
- tests API/e2e : login/logout/session, referentiels, soumission valide/invalide, doublon, fichiers refusés, suivi minimisé, accès document autorisé/refusé, transitions de statut et audit ;
- tests frontend : six étapes, erreurs, retour arrière, état serveur, responsive/accessibilité de base ;
- build production frontend et backend ;
- scan dépendances/secrets et analyse statique ;
- migration fraîche + seed idempotent + démarrage Docker ;
- test manuel documenté sans donnée réelle.

Ne pas affirmer « tests passés » dans un compte rendu si la commande n’a pas été lancée. Indiquer commande, date, environnement, résultat et éventuels tests non exécutés.

---

## 11. CI/CD, Docker, environnements et secrets

### Variables d’environnement

Fournir `.env.example` sans valeur sensible, avec au minimum : `NODE_ENV`, `PORT`, `DATABASE_URL`, `WEB_ORIGIN`, `SESSION_SECRET` ou paramètres de session, `COOKIE_SECURE`, `STORAGE_DRIVER`, `PRIVATE_STORAGE_ROOT` ou paramètres S3, limites upload, `LOG_LEVEL`, `SENTRY_DSN` optionnel, paramètres de rétention et variables de seed non secrètes. Valider toutes les variables au démarrage avec Zod et échouer clairement si une variable production manque.

Secrets uniquement dans le gestionnaire de secrets de l’environnement/CI. Ne jamais les imprimer, committer, intégrer à une image ou mettre dans un compte rendu. `.env` est ignoré par Git.

### Docker

- Images multi-stage, utilisateur non root, dépendances verrouillées (`pnpm --frozen-lockfile`), healthchecks, timezone/locale explicites.
- `docker-compose.yml` de développement : API, web, PostgreSQL, volume privé de documents ; pas de secret par défaut de production.
- Production : image immuable, reverse proxy HTTPS, réseau privé DB, volume/objet privé pour documents, migrations exécutées dans une étape contrôlée avant trafic.
- Ne jamais exposer PostgreSQL ou le volume de documents à Internet.

### CI/CD

Sur chaque PR : install frozen, format check, lint, typecheck, tests unitaires/intégration, scan secrets, build. Sur branche de livraison : migration contrôlée, déploiement, smoke tests `/health`, rollback documenté. Les artefacts de test ne contiennent aucune donnée personnelle réelle.

---

## 12. Migrations, seeds, sauvegarde et observabilité

- `prisma migrate dev` seulement en développement ; `prisma migrate deploy` en environnement de déploiement.
- Seed reproductible et idempotent ; insérer seulement les filières/niveaux officiellement confirmés ou marquer clairement les fixtures de développement.
- Compte admin initial créé par commande opérateur demandant le secret hors ligne, jamais par identifiant universel.
- Sauvegardes PostgreSQL chiffrées, test de restauration périodique, rétention et accès minimal ; sauvegarder séparément les documents privés ou utiliser un stockage avec versioning. Documenter RPO/RTO lorsqu’ils sont confirmés ; sinon les noter comme questions ouvertes.
- Logs structurés avec `requestId`, durée, route, statut, code d’erreur, acteur anonymisé ; exclusion stricte des payloads sensibles et fichiers.
- `/health/live` vérifie le processus ; `/health/ready` vérifie les dépendances sans divulguer leur configuration. Ajouter métriques de latence, erreurs, volume de soumissions, uploads refusés, sessions et espace de stockage, agrégées sans données personnelles.
- Alertes pour erreurs 5xx, DB indisponible, échec backup, saturation disque et taux d’échec login anormal.

---

## 13. Commandes de référence

Les scripts doivent exister dans `package.json` racine et être alignés avec les packages réels :

```bash
pnpm install
pnpm dev
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e
pnpm build
pnpm format:check
pnpm prisma:generate
pnpm prisma:migrate:dev
pnpm prisma:migrate:deploy
pnpm prisma:seed
pnpm db:reset                 # développement uniquement, destructif et explicitement confirmé
pnpm docker:up
pnpm docker:down
pnpm audit:dependencies
```

Avant d’ajouter une commande, vérifier qu’elle fonctionne dans le dépôt. Dans les comptes rendus, recopier la commande exacte et son exit code ; ne pas transformer une commande prévue en validation réussie.

---

## 14. Phases d’implémentation par lots verticaux

### Phase 0 — Inspection et cadrage

Lister fichiers et scripts existants, lire README/config/migrations, vérifier l’état Git, identifier secrets et données réelles, comparer au rapport et au brouillon. Créer `docs/decisions/open-questions.md` et les ADR de stack/auth/storage. Aucun code métier avant cette phase.

### Phase 1 — Fondation exécutable

Initialiser pnpm, TypeScript strict, lint/format, NestJS, React/Vite, packages partagés, Docker PostgreSQL, validation env, healthchecks et CI minimale. Prouver que lint/typecheck/build et démarrage fonctionnent.

### Phase 2 — Schéma et référentiels

Modéliser Prisma, migration, seed de développement, services référentiels, contrats Zod/API, pages publiques filières/admission. Vérifier migration fraîche et seed idempotent.

### Phase 3 — Auth/session/RBAC

Implémenter Admin, sessions, login/logout/me, cookies sécurisés, CSRF, guards, rôles, rate limit et audit de sécurité. Tester tout refus d’accès, pas seulement le chemin nominal.

### Phase 4 — Candidature verticale

Livrer de bout en bout la soumission d’un dossier : six étapes frontend, validation partagée, API multipart, anti-doublon, transaction, code de suivi, réponse de succès et audit. Tests avec fichiers synthétiques non sensibles.

### Phase 5 — Documents privés

Livrer validation magic bytes, stockage privé, métadonnées, streaming autorisé, nettoyage en erreur, headers de téléchargement, quotas et tests d’accès horizontal.

### Phase 6 — Administration et workflow

Dashboard, liste paginée/recherche/filtres, détail, décision avec transition, motif, version/audit, RBAC par action, gestion des referentiels/admins uniquement si confirmée.

### Phase 7 — Durcissement et exploitation

Observabilité, sauvegardes/restauration testée, Docker production, CI/CD, tests e2e, scan sécurité, documentation runbook, smoke tests et revue complète des questions ouvertes.

### Phase 8 — Acceptation

Faire une démonstration reproductible avec données de test, publier le rapport de commandes réellement exécutées, obtenir la validation institutionnelle des points ouverts et seulement ensuite préparer la mise en production.

---

## 15. Definition of Done

Un lot est terminé seulement si :

- le code est TypeScript strict et sans dette volontaire non documentée ;
- les contrats Zod, API, DB et UI sont cohérents ;
- les erreurs nominales et limites sont gérées ;
- auth/RBAC/audit sont appliqués aux actions concernées ;
- aucun secret ou document n’est exposé ;
- migrations/seeds sont reproductibles ;
- tests pertinents passent réellement ;
- lint, typecheck et build du périmètre ont été exécutés ;
- documentation et `open-questions.md` sont à jour ;
- le compte rendu indique ce qui a été fait, vérifié, non vérifié et reste à décider.

### Critères d’acceptation minimums

1. Un visiteur navigue dans l’espace public et consulte les référentiels actifs.
2. Un candidat complète les six étapes, reçoit des erreurs compréhensibles et ne perd pas sa saisie.
3. Le serveur refuse une charge invalide même si le client est contourné.
4. Une candidature valide est persistée de manière transactionnelle avec statut `EN_ATTENTE`.
5. Les fichiers non autorisés, trop volumineux, falsifiés ou exécutables sont refusés et non conservés.
6. Le code de suivi permet une consultation publique minimale, sans PII ni document privé.
7. Un admin non authentifié ne lit aucune donnée ; un rôle insuffisant est refusé ; aucun accès horizontal aux documents n’est possible.
8. L’admin autorisé consulte, filtre, ouvre un dossier et change le statut selon les transitions ; un rejet exige un motif.
9. Toute action sensible est auditée sans secret ni contenu documentaire.
10. Un déploiement propre peut appliquer les migrations, démarrer les services, passer les healthchecks et être sauvegardé/restauré selon la documentation.

---

## 16. Règles Git et interdictions

### Git

- Branches courtes : `feat/`, `fix/`, `chore/`, `docs/`, `test/`.
- Commits atomiques, impératifs, sans secret ni donnée réelle ; format Conventional Commits recommandé.
- Une PR = un objectif vertical ; description avec contexte, changements, migrations, risques, tests exécutés et captures anonymisées.
- Rebase/merge sans écraser le travail d’autrui ; revue obligatoire avant branche protégée.
- Toute migration, changement de contrat, permission ou comportement de rétention doit être signalé dans la PR et un ADR si décision structurante.

### Interdictions absolues

- Pas de PHP, JavaScript applicatif, Express ou MySQL dans la nouvelle application sauf migration outillée explicitement décidée.
- Pas de microservices prématurés, SQLite de production, `db push` en production, SQL construit par concaténation ou `any` de convenance.
- Pas de JWT/session en `localStorage`, mot de passe codé en dur, compte admin universel, secret dans Git ou log sensible.
- Pas de dossier uploads servi statiquement, URL publique permanente de document, nom de fichier utilisateur utilisé tel quel, confiance dans l’extension/MIME déclaré.
- Pas de validation uniquement côté client, statut changé sans audit, suppression destructive non confirmée, copie silencieuse d’exigences absentes.
- Pas de « fake success », de mock présenté comme intégration réelle, de test sauté non signalé, ni de capture de dossier réel.

---

## 17. Méthode de résolution des ambiguïtés

1. Repérer l’ambiguïté et citer la source concernée.
2. L’inscrire dans `docs/decisions/open-questions.md` avec : identifiant, question, contexte, options, hypothèse provisoire, risque, impact API/DB/UI/sécurité et décideur attendu.
3. Choisir l’option la plus réversible et la plus sûre uniquement si le travail doit avancer ; marquer le code/config `ASSUMPTION` et ajouter un test qui rend le comportement visible.
4. Ne pas seed-er de données institutionnelles non confirmées comme si elles étaient officielles.
5. Mettre à jour l’ADR et les contrats après décision ; migration explicite si nécessaire.
6. Dans le compte rendu, séparer clairement « confirmé », « hypothèse » et « bloqué ».

Exemples à inscrire avant de figer : liste officielle et codes des filières, niveaux ouverts, pièces obligatoires et taille/type, année académique, unicité et stratégie de doublon, rôles réels, transitions après validation, notification/récépissé/QR, rétention, sauvegardes et RPO/RTO.

---

## 18. Format obligatoire des comptes rendus

À la fin de chaque lot, écrire un compte rendu court dans la PR ou `docs/progress/` :

```markdown
# Compte rendu — AAAA-MM-JJ — <lot>

## Objectif

## Réalisé

- ...

## Décisions / hypothèses

- Confirmé : ...
- Hypothèse : ...
- Ouvert : `docs/decisions/open-questions.md#...`

## Commandes exécutées et résultats

- `pnpm lint` — PASS/FAIL/NON EXECUTÉ — exit code — résumé

## Tests et preuves

## Risques / limites

## Suite proposée
```

Un résultat `NON EXECUTÉ` reste `NON EXECUTÉ`, jamais `PASS` par déduction. Les preuves doivent être anonymisées et ne doivent jamais contenir de secret, token, PII ou aperçu de document.

---

## 19. Utilisation dans Antigravity

1. Placer ce fichier exactement à la racine du dépôt sous `SKILLS.md`.
2. Dans Antigravity, ouvrir le dépôt racine et demander à Gemini de lire `SKILLS.md` avant toute action.
3. Lui faire commencer par l’inspection de l’existant et la création de `docs/decisions/open-questions.md`, puis demander un seul lot vertical à la fois.
4. Après chaque lot, exiger le compte rendu au format de la section 18 et les commandes réellement exécutées.
5. Ne jamais demander à l’agent de contourner une question institutionnelle ; faire valider les décisions et reporter leur identifiant dans les ADR.
6. Avant fusion ou déploiement, vérifier indépendamment les secrets, migrations, droits des documents, résultats CI et critères d’acceptation.

**Instruction initiale recommandée à Gemini :** « Lis `SKILLS.md`, inspecte le dépôt sans modifier, établis l’inventaire, crée la liste des questions ouvertes sans inventer de métier, puis propose le premier lot vertical et ses commandes de validation. »

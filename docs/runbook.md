# Manuel d'Exploitation (Runbook) — ISTM-Bukavu

Ce guide opérationnel s'adresse aux administrateurs système et aux développeurs chargés du déploiement, de la supervision et de la maintenance de la plateforme web d'admission de l'**ISTM-Bukavu**.

---

## 1. Architecture Générale & Prérequis

- **Runtime** : Node.js >= 20.x, pnpm >= 9.x
- **Base de données** : PostgreSQL >= 15.x
- **Services** :
  - `apps/api` : Backend NestJS sur port 3000 (ou configuré via `PORT`)
  - `apps/web` : Frontend React/Vite sur port 5173 (ou serveur statique de production)
  - `storage/private_uploads` : Répertoire physique de stockage des pièces justificatives privées

---

## 2. Procédures de Démarrage et d'Arrêt

### Démarrage en Environnement de Développement

```bash
# 1. Cloner le dépôt et installer les dépendances
pnpm install

# 2. Configurer les variables d'environnement
cp .env.example .env

# 3. Synchroniser le schéma Prisma et charger le seed
pnpm --filter @istm-bukavu/api prisma:generate
pnpm --filter @istm-bukavu/api prisma:migrate:dev
pnpm --filter @istm-bukavu/api prisma:seed

# 4. Lancer simultanément l'API et l'application Web
pnpm dev
```

### Démarrage en Mode Production (Mono-hôte)

```bash
# 1. Compiler l'ensemble des packages et applications
pnpm build

# 2. Exécuter les migrations de production
pnpm --filter @istm-bukavu/api prisma:migrate:deploy

# 3. Démarrer le serveur API
NODE_ENV=production node apps/api/dist/main.js
```

---

## 3. Gestion des Identifiants et Secrets

### Compte Administrateur Initial

Le seed génère un compte super administrateur par défaut :

- **Email** : `admin@istm-bukavu.ac.cd`
- **Mot de passe** : `ISTM@Admin2024!`

> [!IMPORTANT]
> Dès la première connexion sur `/admin/login`, le mot de passe du super administrateur doit être changé.

### Rotation du `SESSION_SECRET`

Si le secret de session est compromis ou lors d'une rotation périodique :

1. Mettre à jour `SESSION_SECRET` dans le fichier `.env` avec une chaîne aléatoire cryptographique d'au moins 32 caractères :
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
2. Révoquer toutes les sessions actives en base :
   ```sql
   UPDATE admin_sessions SET "revokedAt" = NOW() WHERE "revokedAt" IS NULL;
   ```
3. Redémarrer le service backend `apps/api`.

---

## 4. Diagnostics et Résolution d'Incidents

### 1. La base de données ne répond plus (Erreurs 500 récurrentes)

- **Vérification** : Tester le endpoint `/api/v1/health/ready`.
- **Diagnostic** : Vérifier que le service PostgreSQL est actif et que `DATABASE_URL` est accessible.
- **Action** :
  ```bash
  # Vérifier l'état de PostgreSQL
  systemctl status postgresql
  # ou sous Windows
  Get-Service postgresql*
  ```

### 2. Échecs de téléversement des pièces jointes (Erreur 400)

- **Diagnostic** : Le service inspecte les **Magic Bytes**. Si le candidat soumet un faux fichier (ex: script texte ou exécutable renommé en `.pdf`), l'API rejette le fichier pour préserver la sécurité.
- **Vérification** : Consulter la table `audit_logs` pour l'action `DOCUMENT_UPLOAD_REJECTED`.
- **Espace disque** : S'assurer que le point de montage de `storage/private_uploads` dispose d'un espace libre supérieur à 1 Go.

### 3. Session expirée ou déconnexion inattendue

- Les cookies `istm_session` ont une durée de vie maximale de **24 heures**.
- Si l'IP ou le User-Agent change drastiquement ou si la session a été révoquée, l'accès est automatiquement coupé conformément aux exigences de sécurité de `SKILLS.md`.

---

## 5. Procédures de Sauvegarde et Restauration

Consulter le guide dédié [infra/backup/README.md](file:///d:/Ruboto/infra/backup/README.md) pour les détails d'exécution de `backup.ps1` / `backup.sh` et `restore.ps1` / `restore.sh`.

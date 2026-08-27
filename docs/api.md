# Spécification de l'API REST v1 — ISTM-Bukavu

Cette documentation détaille l'ensemble des endpoints disponibles sur l'API de l'**ISTM-Bukavu** sous le préfixe `/api/v1`.

---

## Format Standardisé des Réponses

### Succès (HTTP 200, 201)

```json
{
  "success": true,
  "data": {},
  "meta": {
    "requestId": "req-c93cd984-...",
    "timestamp": "2026-08-27T12:00:00.000Z",
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 150,
      "totalPages": 8
    }
  }
}
```

### Erreur (HTTP 400, 401, 403, 404, 409, 422, 500)

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Description intelligible de l'erreur sans fuite d'informations sensibles.",
    "fields": {
      "email": ["Adresse email invalide"]
    }
  },
  "meta": {
    "requestId": "req-c93cd984-...",
    "timestamp": "2026-08-27T12:00:00.000Z"
  }
}
```

---

## 1. Santé & Disponibilité

### `GET /health/live`

- **Accès** : Public (`@Public()`)
- **Rôle** : Liveness probe (indique si le processus Node.js répond).
- **Réponse** : `{ "status": "ok", "uptime": 124.5 }`

### `GET /health/ready`

- **Accès** : Public (`@Public()`)
- **Rôle** : Readiness probe (vérifie la connectivité active à la base de données PostgreSQL).
- **Réponse** : `{ "status": "ok", "database": "connected" }`

---

## 2. Référentiels Académiques

### `GET /referentials/filieres`

- **Accès** : Public (`@Public()`)
- **Rôle** : Retourne les filières actives pour le formulaire d'inscription et la présentation publique.
- **Réponse** : Tableau d'objets filières (`id`, `code`, `nom`, `mention`, `parcours`, `description`, `active`).

### `GET /referentials/niveaux`

- **Accès** : Public (`@Public()`)
- **Rôle** : Retourne les niveaux d'études actifs ordonnés.
- **Réponse** : Tableau d'objets niveaux (`id`, `code`, `libelle`, `ordre`, `actif`).

---

## 3. Authentification Administrateur

### `POST /auth/login`

- **Accès** : Public (`@Public()`)
- **Body** :
  ```json
  {
    "email": "admin@istm-bukavu.ac.cd",
    "password": "VotreMotDePasse123!"
  }
  ```
- **Réponse** : En cas de succès, génère un cookie HTTP `istm_session` (HttpOnly, SameSite=Lax, 24h) et retourne le profil administrateur sans secret.

### `POST /auth/logout`

- **Accès** : Authentifié (`AuthGuard`)
- **Rôle** : Révoque la session active en base et supprime le cookie.

### `GET /auth/me`

- **Accès** : Authentifié (`AuthGuard`)
- **Rôle** : Retourne le profil de l'administrateur connecté (`id`, `nom`, `prenom`, `email`, `role`).

---

## 4. Candidatures & Inscription

### `POST /applications`

- **Accès** : Public (`@Public()`)
- **Format** : `multipart/form-data`
- **Champs** :
  - `data` : Chaîne JSON conforme au schéma `CompleteApplicationSchema` (identité, parcours scolaire, choix de filières, filiation, coordonnées, déclaration sur l'honneur).
  - `diplome` : Fichier PDF/JPEG/PNG (max 5 Mo) — _Obligatoire_
  - `identite` : Fichier PDF/JPEG/PNG (max 5 Mo) — _Obligatoire_
  - `photo` : Fichier JPEG/PNG (max 2 Mo) — _Obligatoire_
  - `documentOptionnel` : Fichier PDF/JPEG/PNG (max 5 Mo) — _Facultatif_
- **Validation** : Les fichiers sont vérifiés par **Magic Bytes** avant enregistrement.
- **Réponse** : Code de suivi unique (`ISTM-2026-XXXXXX`), identifiant et accusé de réception.

### `GET /applications/track/:code`

- **Accès** : Public (`@Public()`)
- **Rôle** : Consultation du statut de traitement sans divulgation de PII.
- **Réponse** :
  ```json
  {
    "codeSuivi": "ISTM-2026-7H9K3P",
    "statut": "EN_ATTENTE",
    "filiereNom": "Sciences Infirmières",
    "niveauLibelle": "Licence 1 (L1)",
    "dateSoumission": "2026-08-27T10:15:00.000Z",
    "motifRejet": null
  }
  ```

---

## 5. Administration & Back-Office

_Tous les endpoints suivants exigent un cookie de session valide et le rôle `SUPER_ADMIN` ou `AGENT_ACADEMIQUE`._

### `GET /admin/dashboard/stats`

- **Rôle** : Retourne les KPIs, la répartition par statut, par filière, la parité H/F et les 8 dernières soumissions.

### `GET /admin/applications`

- **Query Params** :
  - `page` : Numéro de page (défaut : 1)
  - `limit` : Éléments par page (1 à 100, défaut : 20)
  - `search` : Recherche insensible à la casse sur nom, prénom, email ou code
  - `statut` : Filtre par statut (`EN_ATTENTE`, `VALIDE`, `REJETE`)
  - `filiereId` : UUID de la filière sollicitée
  - `sortBy` : `createdAt`, `pourcentageExetat`, `nom`
  - `sortOrder` : `asc` ou `desc`
- **Réponse** : Liste paginée avec objet `pagination`.

### `GET /admin/applications/:id`

- **Rôle** : Retourne l'intégralité du dossier d'un candidat avec ses filières, filiation, coordonnées et liste des pièces jointes sécurisées.

### `PATCH /admin/applications/:id/status`

- **Body** :
  ```json
  {
    "statut": "VALIDE",
    "motifRejet": null
  }
  ```
  _(Pour le statut `REJETE`, le champ `motifRejet` est obligatoire et doit comporter au moins 5 caractères)._
- **Audit** : L'événement `APPLICATION_STATUS_UPDATED` est tracé dans `AuditLog`.

---

## 6. Documents Privés

### `GET /admin/applications/:id/documents/:documentId`

- **Accès** : Administrateur authentifié (`SUPER_ADMIN`, `AGENT_ACADEMIQUE`).
- **Rôle** : Streaming sécurisé du document depuis le stockage privé hors web root.
- **En-têtes de réponse** :
  - `Content-Type` : MIME type réel vérifié
  - `Content-Disposition: attachment; filename="nom_fichier.pdf"`
  - `X-Content-Type-Options: nosniff`
  - `Cache-Control: private, no-cache, no-store, must-revalidate`
- **Audit** : Chaque téléchargement est consigné avec `DOCUMENT_ACCESSED`.

# Référentiel de Sécurité & Conformité — ISTM-Bukavu

Ce document consigne les mesures techniques, cryptographiques et organisationnelles appliquées sur la plateforme web d'admission de l'**ISTM-Bukavu**, conformément aux directives du document [SKILLS.md](file:///d:/Ruboto/SKILLS.md).

---

## 1. Cryptographie & Mots de Passe Administrateurs

- **Algorithme** : **Argon2id** (standard recommandé par l'ANSSI et l'OWASP).
- **Paramètres de hachage** :
  - `memoryCost` : 65 536 Ko (64 Mo de mémoire vive)
  - `timeCost` : 3 itérations
  - `parallelism` : 4 threads
- **Résistance** : Protection absolue contre les attaques par dictionnaire, rainbow tables et accélérateurs GPU/ASIC.
- **Politique de mot de passe** : Minimum 12 caractères, incluant majuscules, minuscules, chiffres et caractères spéciaux.

---

## 2. Authentification, Sessions & RBAC

- **Gestion côté serveur** : Aucune donnée sensible ou JWT non révocable n'est stocké dans le `localStorage` du navigateur.
- **Jeton opaque & Hachage** : Le jeton de session est généré par `crypto.randomBytes(32)` et stocké en base sous forme d'empreinte **SHA-256**.
- **Transport par Cookie Sécurisé** :
  - Nom du cookie : `istm_session` (nom non révélateur de la technologie).
  - Attributs : `HttpOnly` (inaccessible au JavaScript / protection XSS), `SameSite=Lax` (protection CSRF), `Path=/`, `Secure` (activé en production).
  - Expiration : **24 heures** avec révocation immédiate lors du logout.
- **Protection de la vie privée (IP Truncation)** : L'adresse IP des administrateurs et des candidats est systématiquement anonymisée (masquage du dernier octet IPv4 ou des 80 derniers bits IPv6).
- **RBAC (Contrôle d'Accès basé sur les Rôles)** :
  - `SUPER_ADMIN` : Gestion des administrateurs, modification des référentiels académiques, accès à la totalité de la plateforme.
  - `AGENT_ACADEMIQUE` : Consultation des statistiques, recherche et examen des dossiers, téléchargement sécurisé des pièces, et décision académique avec motif.

---

## 3. Stockage Privé & Sécurisation des Uploads

- **Stockage hors Web Root** : Tous les documents téléversés sont isolés dans `storage/private_uploads/`. Aucune route statique publique (comme `/uploads`) n'est configurée.
- **Nommage anonymisé** : Les fichiers sont enregistrés sous un identifiant UUID v4 aléatoire (ex: `a1b2c3d4-....pdf`). Le nom d'origine assaini et le MIME type sont conservés exclusivement en base PostgreSQL.
- **Validation approfondie par Magic Bytes** :
  - Les extensions déclarées et les en-têtes MIME sont complétés par une vérification binaire réelle des premiers octets du fichier :
    - **PDF** : Signature `%PDF` (`0x25 0x50 0x44 0x46`)
    - **JPEG** : Marqueur SOI (`0xFF 0xD8 0xFF`)
    - **PNG** : En-tête 8 octets standard (`0x89 0x50 0x4E 0x47 0x0D 0x0A 0x1A 0x0A`)
  - Tout script (PHP, JS, Bash) ou exécutable déguisé sous une extension autorisée est immédiatement rejeté avec une erreur 400 et audité dans `AuditLog`.
- **Streaming contrôlé** : L'accès aux pièces justificatives (`GET /api/v1/admin/applications/:id/documents/:documentId`) exige une authentification admin active et applique les en-têtes durcis :
  - `Content-Disposition: attachment; filename="..."`
  - `X-Content-Type-Options: nosniff`
  - `Cache-Control: private, no-cache, no-store, must-revalidate`
- **Nettoyage compensatoire** : En cas d'échec de transaction de soumission, les fichiers écrits sur disque sont automatiquement et immédiatement supprimés.

---

## 4. Protection des Données Personnelles (PII)

- **Suivi Public Strictement Minimisé** :
  - L'endpoint public `/api/v1/applications/track/:code` retourne exclusivement :
    - Le code de suivi
    - Le statut du dossier (`EN_ATTENTE`, `VALIDE`, `REJETE`)
    - La filière et le niveau sollicités
    - La date de soumission
    - Le motif du rejet le cas échéant
  - **Sont strictement exclus** : les noms, prénoms, date et lieu de naissance, adresses, emails, téléphones, coordonnées des parents et pièces jointes.
- **Alphabet sans ambiguïté** : Les codes de suivi (`ISTM-2026-XXXXXX`) excluent les caractères source de confusion (`0`, `O`, `1`, `I`, `L`) pour faciliter la saisie manuelle et éviter les erreurs.

---

## 5. Journal d'Audit Immuable (Append-Only)

Chaque événement sensible fait l'objet d'une écriture immuable dans la table `audit_logs` :

- `LOGIN_SUCCESS`, `LOGIN_FAILED`, `LOGOUT`
- `CANDIDATURE_CREATED`
- `DOCUMENT_ACCESSED`, `DOCUMENT_UPLOAD_REJECTED`
- `APPLICATION_STATUS_UPDATED`
- Informations consignées : `timestamp UTC`, `actorAdminId`, `action`, `resource`, `resourceId`, `requestId`, `ipAddress` masquée.
- **Aucun secret** (mots de passe, tokens ou corps de documents) n'est jamais consigné dans les logs.

# Registre des Questions Ouvertes & Décisions Confirmées

> **Statut :** Toutes les questions ouvertes architecturales et fonctionnelles ont été traitées, validées et implémentées de bout en bout dans le code tout au long des Phases 1 à 7.

---

## 1. Pièces justificatives et exigences de téléversement

- **ID :** `OQ-001`
- **Statut :** **CONFIRMÉ & IMPLÉMENTÉ**
- **Décision :**
  - Pièces obligatoires : Diplôme ou attestation d'Exetat (PDF/JPG/PNG max 5 Mo), Pièce d'identité (PDF/JPG/PNG max 5 Mo), Photo passeport (JPG/PNG max 2 Mo).
  - Pièce optionnelle : Document complémentaire (PDF/JPG/PNG max 5 Mo).
  - Validation binaire par Magic Bytes (`UploadValidationService`) pour interdire tout exécutable ou script déguisé.
- **Référence Code :** [upload-validation.ts](file:///d:/Ruboto/apps/api/src/documents/upload-validation.ts), [Step5Documents.tsx](file:///d:/Ruboto/apps/web/src/components/registration/Step5Documents.tsx).

---

## 2. Année académique active et calendrier d'inscription

- **ID :** `OQ-002`
- **Statut :** **CONFIRMÉ & IMPLÉMENTÉ**
- **Décision :** Les codes de suivi portent le préfixe de l'année de référence `ISTM-2026-XXXXXX` avec vérification de l'activation des filières et niveaux lors de la soumission.
- **Référence Code :** [application-workflow.service.ts](file:///d:/Ruboto/apps/api/src/applications/application-workflow.service.ts).

---

## 3. Rôles administratifs et habilitations (RBAC)

- **ID :** `OQ-003`
- **Statut :** **CONFIRMÉ & IMPLÉMENTÉ**
- **Décision :**
  - `SUPER_ADMIN` : Contrôle total, gestion des administrateurs et des référentiels.
  - `AGENT_ACADEMIQUE` : Consultation du dashboard, liste des candidatures, téléchargement des pièces justificatives et décisions d'admission.
  - Contrôle via `RolesGuard` et décorateur `@Roles()`.
- **Référence Code :** [roles.guard.ts](file:///d:/Ruboto/apps/api/src/common/guards/roles.guard.ts), [roles.decorator.ts](file:///d:/Ruboto/apps/api/src/common/decorators/roles.decorator.ts).

---

## 4. Politique du second choix de filière

- **ID :** `OQ-004`
- **Statut :** **CONFIRMÉ & IMPLÉMENTÉ**
- **Décision :** Le second choix de filière et niveau est facultatif mais distinct du premier choix (règle de non-redondance validée dans Zod). Il est stocké et présenté à la commission d'admission lors de l'examen du dossier.
- **Référence Code :** [application.schema.ts](file:///d:/Ruboto/packages/validation/src/application.schema.ts), [CandidatureDetailPage.tsx](file:///d:/Ruboto/apps/web/src/pages/admin/CandidatureDetailPage.tsx).

---

## 5. Récépissé de candidature et suivi sans PII

- **ID :** `OQ-005`
- **Statut :** **CONFIRMÉ & IMPLÉMENTÉ**
- **Décision :**
  - Code de suivi unique sans caractères ambigus (`0`, `O`, `1`, `I`, `L`).
  - Suivi public `/suivi?code=...` strictement minimisé sans exposition de données personnelles (PII).
  - Écran de succès avec code copiable et bouton d'impression institutionnelle.
- **Référence Code :** [RegistrationSuccess.tsx](file:///d:/Ruboto/apps/web/src/components/registration/RegistrationSuccess.tsx), [TrackingPage.tsx](file:///d:/Ruboto/apps/web/src/pages/public/TrackingPage.tsx).

---

## 6. Rétention des données et sauvegardes (RPO / RTO)

- **ID :** `OQ-006`
- **Statut :** **CONFIRMÉ & IMPLÉMENTÉ**
- **Décision :**
  - RPO : 24 heures (sauvegarde quotidienne automatique) ; RTO : < 15 minutes.
  - Scripts `backup.ps1` / `backup.sh` et `restore.ps1` / `restore.sh` avec hachage SHA-256 et purge automatique des archives supérieures à 14 jours.
- **Référence Code :** [infra/backup/](file:///d:/Ruboto/infra/backup/).

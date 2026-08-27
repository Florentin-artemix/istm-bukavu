# ADR-003 : Stockage Privé et Sécurisé des Pièces Justificatives

- **Statut :** Accepté
- **Date :** 2026-08-26
- **Décideurs :** Équipe de Développement / Gemini Agent

## Contexte

Les pièces justificatives déposées par les candidats (diplômes, cartes d'identité, photos) contiennent des données personnelles sensibles et ne doivent jamais être accessibles publiquement sur le Web.

## Décision

- **Stockage physique hors Web Root** : Les fichiers sont enregistrés dans un répertoire privé non desservi directement par un serveur web statique (ex: `apps/api/storage/private_uploads/` ou S3 privé).
- **Nommage anonymisé** : Les fichiers sont renommés avec un UUID v4 aléatoire au moment de l'écriture. Le nom original assaini et le MIME type réel sont conservés en base PostgreSQL (`CandidatureDocument`).
- **Consultation contrôlée** : L'accès au contenu binaire se fait exclusivement via un endpoint API sécurisé (`GET /api/v1/admin/applications/:id/documents/:documentId`) vérifiant l'authentification et les habilitations RBAC de l'administrateur.
- **En-têtes de sécurité** : Servis avec `Content-Disposition: attachment` (ou `inline` contrôlé), `X-Content-Type-Options: nosniff` et la signature MIME validée (Magic Bytes).

## Conséquences

- Élimination des fuites de documents par énumération d'URLs publiques.
- Contrôle d'accès et audit strict de chaque consultation de document.

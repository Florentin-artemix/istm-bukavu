# ADR-002 : Authentification et Gestion des Sessions Administrateur

- **Statut :** Accepté
- **Date :** 2026-08-26
- **Décideurs :** Équipe de Développement / Gemini Agent

## Contexte

Les administrateurs (Super Admin et Agents Académiques) doivent s'authentifier pour traiter les candidatures et accéder aux pièces justificatives confidentielles.

## Décision

- Authentification par **session serveur persistée en base de données** (`AdminSession`) avec cookie opaque `HttpOnly`.
- **Attributs du Cookie** : `HttpOnly`, `Secure` (en production), `SameSite=Lax`, nom générique non révélateur.
- **Hachage des mots de passe** : Argon2id (ou bcrypt avec coût >= 10).
- **Gestion des jetons** : Aucun token d'administration stocké dans le `localStorage` du navigateur.
- **Révocation** : Possibilité de révoquer immédiatement une session depuis le serveur (logout ou invalidation forcée).

## Conséquences

- Protection contre les attaques XSS ciblant les jetons.
- Traçabilité et révocation instantanée des accès administratifs.

# Procédures de Sauvegarde et de Restauration — ISTM-Bukavu

Ce document décrit la stratégie, l'outillage et les procédures opérationnelles de sauvegarde et de restauration de la base de données PostgreSQL de la plateforme d'admission de l'**ISTM-Bukavu**.

---

## 1. Objectifs de Continuité d'Activité

| Métrique                           | Valeur Cible     | Description                                                                                                                                         |
| ---------------------------------- | ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| **RPO** (Recovery Point Objective) | **24 heures**    | Perte maximale tolérée de données en cas de sinistre majeur. Garanti par une sauvegarde quotidienne automatique nocturne (02h00 UTC).               |
| **RTO** (Recovery Time Objective)  | **< 15 minutes** | Temps maximal nécessaire pour restaurer l'intégralité du schéma, des candidatures et du journal d'audit sur une instance PostgreSQL opérationnelle. |

---

## 2. Structure des Scripts

- `backup.ps1` / `backup.sh` : Dump logique complet (`pg_dump`), compression, horodatage UTC, génération de la somme de contrôle cryptographique SHA-256 (`.sha256`), et purge automatique des archives antérieures à 14 jours.
- `restore.ps1` / `restore.sh` : Vérification d'intégrité de l'empreinte SHA-256 avant réinjection, confirmation de sécurité opérateur et restauration via `psql`.

---

## 3. Procédure de Sauvegarde

### Sous Windows (PowerShell) :

```powershell
# Exécution manuelle
.\infra\backup\backup.ps1 -BackupDir "./backups" -RetentionDays 14

# Avec URL spécifique
.\infra\backup\backup.ps1 -DatabaseUrl "postgresql://postgres:postgres@localhost:5432/istm_bukavu?schema=public"
```

### Sous Linux / Serveur distant (Bash) :

```bash
chmod +x infra/backup/backup.sh
./infra/backup/backup.sh ./backups 14
```

### Automatisation Crontab (Linux) :

```cron
# Sauvegarde quotidienne à 02h00 UTC
0 2 * * * /opt/istm-bukavu/infra/backup/backup.sh /var/backups/istm-bukavu 14 >> /var/log/istm-backup.log 2>&1
```

---

## 4. Procédure de Restauration

> [!CAUTION]
> La restauration réécrit l'état des tables dans la base cible. Assurez-vous d'avoir sauvegardé l'état actuel avant toute opération de récupération.

### Vérification d'intégrité et restauration (PowerShell) :

```powershell
.\infra\backup\restore.ps1 -BackupFile "./backups/istm_bukavu_db_20260827_120000.sql"
```

### Restauration (Bash) :

```bash
chmod +x infra/backup/restore.sh
./infra/backup/restore.sh ./backups/istm_bukavu_db_20260827_120000.sql.gz
```

---

## 5. Test de Restauration à Blanc (Validation Périodique)

Pour garantir que les sauvegardes sont intègres et exploitables, exécuter une restauration test mensuelle sur une base de données de validation éphémère :

```bash
# 1. Créer une base temporaire
psql -U postgres -c "CREATE DATABASE istm_test_restore;"

# 2. Restaurer la dernière sauvegarde
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/istm_test_restore" ./infra/backup/restore.sh ./backups/derniere_archive.sql.gz

# 3. Valider le nombre de candidatures et logs d'audit
psql -U postgres -d istm_test_restore -c "SELECT count(*) FROM candidatures; SELECT count(*) FROM audit_logs;"

# 4. Nettoyer la base de test
psql -U postgres -c "DROP DATABASE istm_test_restore;"
```

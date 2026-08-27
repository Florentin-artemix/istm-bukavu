#!/usr/bin/env bash
# ==============================================================================
# Script de sauvegarde automatique de la base de données PostgreSQL de l'ISTM-Bukavu
# ==============================================================================

set -euo pipefail

BACKUP_DIR="${1:-./backups}"
RETENTION_DAYS="${2:-14}"
DATABASE_URL="${DATABASE_URL:-postgresql://postgres:postgres@localhost:5432/istm_bukavu?schema=public}"

mkdir -p "$BACKUP_DIR"

TIMESTAMP=$(date -u +"%Y%m%d_%H%M%SZ")
BACKUP_FILE="$BACKUP_DIR/istm_bukavu_db_$TIMESTAMP.sql.gz"
CHECKSUM_FILE="$BACKUP_FILE.sha256"

echo "=========================================================="
echo "  ISTM-Bukavu — Sauvegarde Base de Données PostgreSQL"
echo "  Horodatage UTC : $(date -u)"
echo "=========================================================="

echo "[1/3] Exécution du dump logique via pg_dump et compression gzip..."
pg_dump "$DATABASE_URL" --format=plain --no-owner --no-privileges | gzip -c > "$BACKUP_FILE"

echo "[2/3] Calcul de l'empreinte cryptographique SHA-256..."
sha256sum "$BACKUP_FILE" > "$CHECKSUM_FILE"

FILE_SIZE=$(du -h "$BACKUP_FILE" | cut -f1)
echo "      Archive : $(basename "$BACKUP_FILE")"
echo "      Taille  : $FILE_SIZE"
echo "      SHA-256 : $(cat "$CHECKSUM_FILE")"

echo "[3/3] Application de la politique de rétention ($RETENTION_DAYS jours)..."
find "$BACKUP_DIR" -name "istm_bukavu_db_*.sql*" -type f -mtime +"$RETENTION_DAYS" -delete

echo "=========================================================="
echo "  Sauvegarde terminée avec succès !"
echo "=========================================================="

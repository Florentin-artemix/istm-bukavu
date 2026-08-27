#!/usr/bin/env bash
# ==============================================================================
# Script de restauration de la base de données PostgreSQL de l'ISTM-Bukavu
# ==============================================================================

set -euo pipefail

BACKUP_FILE="${1:-}"
DATABASE_URL="${DATABASE_URL:-postgresql://postgres:postgres@localhost:5432/istm_bukavu?schema=public}"

if [ -z "$BACKUP_FILE" ] || [ ! -f "$BACKUP_FILE" ]; then
  echo "Usage: $0 <chemin_vers_archive.sql.gz>"
  exit 1
fi

CHECKSUM_FILE="$BACKUP_FILE.sha256"

echo "=========================================================="
echo "  ISTM-Bukavu — Restauration Base de Données PostgreSQL"
echo "=========================================================="

# 1. Vérification d'intégrité
if [ -f "$CHECKSUM_FILE" ]; then
  echo "[1/2] Contrôle d'intégrité SHA-256..."
  sha256sum -c "$CHECKSUM_FILE"
  echo "      Archive intègre et vérifiée."
fi

# 2. Restauration
echo "[2/2] Restauration dans PostgreSQL..."
gunzip -c "$BACKUP_FILE" | psql "$DATABASE_URL"

echo "=========================================================="
echo "  Restauration complétée avec succès !"
echo "=========================================================="

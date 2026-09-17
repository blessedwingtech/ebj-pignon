#!/usr/bin/env bash
# ==============================================================================
# SIG-EBJP — Script de Sauvegarde PostgreSQL (Linux / VPS / Docker)
# ==============================================================================

set -e

BACKUP_DIR="${BACKUP_DIR:-./backups}"
mkdir -p "$BACKUP_DIR"

DATE_STR=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="$BACKUP_DIR/ebjp_backup_$DATE_STR.sql.gz"

echo "=== Début de la sauvegarde de la base EBJP ==="
echo "Date : $DATE_STR"
echo "Fichier de destination : $BACKUP_FILE"

# Si exécuté avec Docker Compose
if docker ps | grep -q "ebjp_postgres"; then
  echo "Sauvegarde via le conteneur Docker 'ebjp_postgres'..."
  docker exec -t ebjp_postgres pg_dump -U ebjp_user -d ebjp_db | gzip > "$BACKUP_FILE"
else
  echo "Sauvegarde via pg_dump local..."
  pg_dump "$DATABASE_URL" | gzip > "$BACKUP_FILE"
fi

echo " Sauvegarde terminée avec succès : $BACKUP_FILE"
echo "Taille : $(du -h "$BACKUP_FILE" | cut -f1)"

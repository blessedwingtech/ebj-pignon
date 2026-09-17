#!/usr/bin/env bash
# ==============================================================================
# SIG-EBJP — Script de Restauration PostgreSQL (Linux / VPS / Docker)
# ==============================================================================

set -e

if [ -z "$1" ]; then
  echo "Usage: ./scripts/restore.sh <chemin_du_fichier_backup.sql[.gz]>"
  exit 1
fi

BACKUP_FILE="$1"

if [ ! -f "$BACKUP_FILE" ]; then
  echo "Erreur : Le fichier '$BACKUP_FILE' n'existe pas."
  exit 1
fi

echo "=== Début de la restauration de la base EBJP ==="
echo "Fichier source : $BACKUP_FILE"
read -p "ATTENTION : Cela écrasera les données actuelles. Confirmer ? (o/N) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Oo]$ ]]; then
  echo "Restauration annulée."
  exit 0
fi

if docker ps | grep -q "ebjp_postgres"; then
  echo "Restauration via le conteneur Docker 'ebjp_postgres'..."
  if [[ "$BACKUP_FILE" == *.gz ]]; then
    gunzip -c "$BACKUP_FILE" | docker exec -i ebjp_postgres psql -U ebjp_user -d ebjp_db
  else
    cat "$BACKUP_FILE" | docker exec -i ebjp_postgres psql -U ebjp_user -d ebjp_db
  fi
else
  echo "Restauration via psql local..."
  if [[ "$BACKUP_FILE" == *.gz ]]; then
    gunzip -c "$BACKUP_FILE" | psql "$DATABASE_URL"
  else
    psql "$DATABASE_URL" < "$BACKUP_FILE"
  fi
fi

echo " Restauration terminée avec succès !"

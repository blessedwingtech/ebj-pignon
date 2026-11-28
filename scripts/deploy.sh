#!/usr/bin/env bash
# ═══════════════════════════════════════════════════════════════════════════════
#  SIG-EBJP — Script de déploiement automatique & sécurisé
#  Église Baptiste Jérusalem de Pignon
# ─────────────────────────────────────────────────────────────────────────────
#  Usage :  cd /var/www/ebj-pignon && ./scripts/deploy.sh
#  Pré-requis : git, docker, docker compose, pg_dump (dans le conteneur)
# ═══════════════════════════════════════════════════════════════════════════════
set -euo pipefail

# ── Configuration ─────────────────────────────────────────────────────────────
APP_DIR="/var/www/ebj-pignon"
BACKUP_DIR="${APP_DIR}/backups"
COMPOSE="docker compose"
APP_CONTAINER="ebjp_app"
DB_CONTAINER="ebjp_postgres"
BRANCH="main"
HEALTH_URL="http://127.0.0.1:3010"
HEALTH_RETRIES=30          # Nombre max de tentatives (× 2s = 60s)
KEEP_BACKUPS=10            # Conserver les N derniers backups

# ── Couleurs ──────────────────────────────────────────────────────────────────
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

log()   { echo -e "${BLUE}[$(date '+%H:%M:%S')]${NC} $1"; }
ok()    { echo -e "${GREEN}  ✅ $1${NC}"; }
warn()  { echo -e "${YELLOW}  ⚠️  $1${NC}"; }
fail()  { echo -e "${RED}  ❌ $1${NC}"; }

# ── Pré-vérifications ────────────────────────────────────────────────────────
cd "${APP_DIR}" || { fail "Répertoire ${APP_DIR} introuvable."; exit 1; }

echo ""
echo -e "${BLUE}═══════════════════════════════════════════════════════${NC}"
echo -e "${BLUE}  SIG-EBJP — Déploiement Automatique${NC}"
echo -e "${BLUE}  $(date '+%Y-%m-%d %H:%M:%S')${NC}"
echo -e "${BLUE}═══════════════════════════════════════════════════════${NC}"
echo ""

# Vérifier que les conteneurs de base tournent
if ! docker ps --format '{{.Names}}' | grep -q "^${DB_CONTAINER}$"; then
  fail "Le conteneur ${DB_CONTAINER} n'est pas en cours d'exécution."
  echo "   Lancez d'abord : ${COMPOSE} up -d postgres"
  exit 1
fi

# ── Étape 1 : Sauvegarde de la base de données ──────────────────────────────
log "1/6 — Sauvegarde de la base de données..."
mkdir -p "${BACKUP_DIR}"
TIMESTAMP=$(date '+%Y%m%d_%H%M%S')
BACKUP_FILE="${BACKUP_DIR}/ebjp_backup_${TIMESTAMP}.sql.gz"

if docker exec "${DB_CONTAINER}" pg_dump -U ebjp_user ebjp_db | gzip > "${BACKUP_FILE}"; then
  BACKUP_SIZE=$(du -h "${BACKUP_FILE}" | cut -f1)
  ok "Backup créé : ${BACKUP_FILE} (${BACKUP_SIZE})"
else
  fail "Échec du backup ! Déploiement annulé par sécurité."
  exit 1
fi

# Rotation : garder seulement les N derniers backups
BACKUP_COUNT=$(ls -1 "${BACKUP_DIR}"/ebjp_backup_*.sql.gz 2>/dev/null | wc -l)
if [ "${BACKUP_COUNT}" -gt "${KEEP_BACKUPS}" ]; then
  ls -1t "${BACKUP_DIR}"/ebjp_backup_*.sql.gz | tail -n +$((KEEP_BACKUPS + 1)) | xargs rm -f
  ok "Rotation : conservé les ${KEEP_BACKUPS} derniers backups (${BACKUP_COUNT} trouvés)"
fi

# ── Étape 2 : Récupérer les dernières modifications ─────────────────────────
log "2/6 — Pull du code source (branche ${BRANCH})..."
COMMIT_BEFORE=$(git rev-parse --short HEAD)

# Sauvegarder les changements locaux éventuels
if ! git diff --quiet 2>/dev/null || ! git diff --cached --quiet 2>/dev/null; then
  warn "Modifications locales détectées — stash automatique."
  git stash push -m "deploy-auto-stash-${TIMESTAMP}" --quiet
fi

git fetch origin "${BRANCH}" --quiet
git reset --hard "origin/${BRANCH}" --quiet

COMMIT_AFTER=$(git rev-parse --short HEAD)
if [ "${COMMIT_BEFORE}" = "${COMMIT_AFTER}" ]; then
  ok "Déjà à jour (${COMMIT_AFTER}). Rebuild quand même."
else
  ok "Mis à jour : ${COMMIT_BEFORE} → ${COMMIT_AFTER}"
  # Afficher le résumé des commits
  echo ""
  git log --oneline "${COMMIT_BEFORE}..${COMMIT_AFTER}" | head -20 | sed 's/^/      /'
  echo ""
fi

# ── Étape 3 : Build de l'image Docker ───────────────────────────────────────
log "3/6 — Build de l'image Docker..."
BUILD_START=$(date +%s)

if ${COMPOSE} build --no-cache app 2>&1 | tail -5; then
  BUILD_END=$(date +%s)
  BUILD_DURATION=$((BUILD_END - BUILD_START))
  ok "Build réussi en ${BUILD_DURATION}s"
else
  fail "Échec du build Docker !"
  echo ""
  warn "Le backup est disponible à : ${BACKUP_FILE}"
  warn "Pour restaurer : gunzip < ${BACKUP_FILE} | docker exec -i ${DB_CONTAINER} psql -U ebjp_user ebjp_db"
  exit 1
fi

# ── Étape 4 : Redémarrer l'application ──────────────────────────────────────
log "4/6 — Redémarrage de l'application..."
${COMPOSE} up -d app
ok "Conteneur ${APP_CONTAINER} redémarré"

# ── Étape 5 : Synchronisation du schéma Prisma ──────────────────────────────
log "5/6 — Synchronisation du schéma de base de données..."
sleep 3  # Attendre que le conteneur soit prêt

if ${COMPOSE} exec -T app npx prisma db push --skip-generate --accept-data-loss 2>&1 | tail -3; then
  ok "Schéma Prisma synchronisé"
else
  warn "Prisma db push a rencontré un avertissement (non bloquant)"
fi

# ── Étape 6 : Vérification de santé ─────────────────────────────────────────
log "6/6 — Vérification de santé de l'application..."
HEALTHY=false

for i in $(seq 1 ${HEALTH_RETRIES}); do
  HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "${HEALTH_URL}" 2>/dev/null || echo "000")

  if [ "${HTTP_CODE}" = "200" ] || [ "${HTTP_CODE}" = "307" ] || [ "${HTTP_CODE}" = "302" ]; then
    HEALTHY=true
    break
  fi

  # Afficher un point de progression tous les 5 essais
  if [ $((i % 5)) -eq 0 ]; then
    echo -n "."
  fi
  sleep 2
done

echo ""

if [ "${HEALTHY}" = true ]; then
  ok "Application en ligne ! (HTTP ${HTTP_CODE} après ${i} tentative(s))"
else
  fail "L'application ne répond pas après $((HEALTH_RETRIES * 2))s (HTTP ${HTTP_CODE})"
  echo ""
  warn "Derniers logs du conteneur :"
  ${COMPOSE} logs app --tail=25
  echo ""
  warn "Le backup est disponible à : ${BACKUP_FILE}"
  warn "Pour rollback : git reset --hard ${COMMIT_BEFORE} && ${COMPOSE} up -d --build app"
  exit 1
fi

# ── Nettoyage des images Docker obsolètes ────────────────────────────────────
log "Nettoyage des images Docker orphelines..."
docker image prune -f --filter "dangling=true" 2>/dev/null | tail -1 || true

# ── Résumé final ─────────────────────────────────────────────────────────────
echo ""
echo -e "${GREEN}═══════════════════════════════════════════════════════${NC}"
echo -e "${GREEN}  ✅  DÉPLOIEMENT TERMINÉ AVEC SUCCÈS${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════════════${NC}"
echo ""
echo -e "  📦 Commit  : ${COMMIT_AFTER}"
echo -e "  🗄️  Backup  : ${BACKUP_FILE}"
echo -e "  🌐 URL     : ${HEALTH_URL}"
echo -e "  ⏱️  Build   : ${BUILD_DURATION}s"
echo -e "  📅 Date    : $(date '+%Y-%m-%d %H:%M:%S')"
echo ""

# Afficher les conteneurs EBJP
${COMPOSE} ps
echo ""

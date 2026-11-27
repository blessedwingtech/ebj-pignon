#!/usr/bin/env bash
# ==============================================================================
#  VPS HEALTH DASHBOARD — Script de diagnostic rapide et lisible
#  Usage : chmod +x vps-status.sh && ./vps-status.sh
# ==============================================================================

set -u

# Couleurs
BOLD='\033[1m'
DIM='\033[2m'
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

print_header() {
  echo -e "\n${CYAN}${BOLD}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
  echo -e "${CYAN}${BOLD}  $1${NC}"
  echo -e "${CYAN}${BOLD}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
}

status_badge() {
  local pct=$1
  local warn=$2
  local crit=$3
  if [ "$pct" -ge "$crit" ]; then
    echo -e "${RED}${BOLD}[CRITIQUE]${NC}"
  elif [ "$pct" -ge "$warn" ]; then
    echo -e "${YELLOW}${BOLD}[ATTENTION]${NC}"
  else
    echo -e "${GREEN}${BOLD}[OK]${NC}"
  fi
}

clear 2>/dev/null || true
echo -e "${BLUE}${BOLD}"
echo "  ╔══════════════════════════════════════════════════════════════╗"
echo "  ║           TABLEAU DE BORD SANTÉ DU VPS (CONTABO)             ║"
echo "  ╚══════════════════════════════════════════════════════════════╝"
echo -e "${NC}${DIM}  Généré le : $(date '+%d/%m/%Y à %H:%M:%S') • Hôte : $(hostname)${NC}"

# ------------------------------------------------------------------------------
# 1. SYSTÈME & CPU
# ------------------------------------------------------------------------------
print_header "1. SYSTÈME & PROCESSEUR (CPU)"
CORES=$(nproc)
LOAD_1=$(awk '{print $1}' /proc/loadavg)
LOAD_5=$(awk '{print $2}' /proc/loadavg)
LOAD_15=$(awk '{print $3}' /proc/loadavg)
UPTIME_STR=$(uptime -p 2>/dev/null || uptime)

# Calcul % charge sur 1 min par rapport au nombre de cœurs
CPU_PCT=$(awk -v l="$LOAD_1" -v c="$CORES" 'BEGIN { printf "%.0f", (l / c) * 100 }')
[ "$CPU_PCT" -gt 100 ] && CPU_PCT=100

echo -e "  • Uptime      : ${BOLD}${UPTIME_STR}${NC}"
echo -e "  • Cœurs CPU   : ${BOLD}${CORES} vCPU${NC}"
echo -e "  • Charge (1/5/15m) : ${BOLD}${LOAD_1} / ${LOAD_5} / ${LOAD_15}${NC}  (~${CPU_PCT}% capacité) $(status_badge "$CPU_PCT" 70 90)"

# ------------------------------------------------------------------------------
# 2. MÉMOIRE RAM & SWAP
# ------------------------------------------------------------------------------
print_header "2. MÉMOIRE RAM & SWAP"
MEM_TOTAL_MB=$(free -m | awk '/^Mem:/ {print $2}')
MEM_USED_MB=$(free -m | awk '/^Mem:/ {print $3}')
MEM_AVAIL_MB=$(free -m | awk '/^Mem:/ {print $7}')
MEM_PCT=$(awk -v u="$MEM_USED_MB" -v t="$MEM_TOTAL_MB" 'BEGIN { printf "%.0f", (u / t) * 100 }')

SWAP_TOTAL_MB=$(free -m | awk '/^Swap:/ {print $2}')
SWAP_USED_MB=$(free -m | awk '/^Swap:/ {print $3}')

echo -e "  • RAM Totale     : ${BOLD}$(free -h | awk '/^Mem:/ {print $2}')${NC}"
echo -e "  • RAM Utilisée   : ${BOLD}$(free -h | awk '/^Mem:/ {print $3}')${NC} (${MEM_PCT}%) $(status_badge "$MEM_PCT" 75 90)"
echo -e "  • RAM Disponible : ${GREEN}${BOLD}$(free -h | awk '/^Mem:/ {print $7}')${NC} ${DIM}(réellement libre pour de nouvelles apps)${NC}"

if [ "$SWAP_TOTAL_MB" -gt 0 ]; then
  SWAP_PCT=$(awk -v u="$SWAP_USED_MB" -v t="$SWAP_TOTAL_MB" 'BEGIN { printf "%.0f", (u / t) * 100 }')
  echo -e "  • Swap Utilisé   : ${BOLD}$(free -h | awk '/^Swap:/ {print $3}') / $(free -h | awk '/^Swap:/ {print $2}')${NC} (${SWAP_PCT}%)"
else
  echo -e "  • Swap           : ${YELLOW}Aucun swap configuré${NC}"
fi

# ------------------------------------------------------------------------------
# 3. DISQUE & BACKUPS
# ------------------------------------------------------------------------------
print_header "3. ESPACE DISQUE (/)"
DISK_SIZE=$(df -h / | awk 'NR==2 {print $2}')
DISK_USED=$(df -h / | awk 'NR==2 {print $3}')
DISK_AVAIL=$(df -h / | awk 'NR==2 {print $4}')
DISK_PCT=$(df -h / | awk 'NR==2 {gsub("%",""); print $5}')

echo -e "  • Taille totale  : ${BOLD}${DISK_SIZE}${NC}"
echo -e "  • Espace utilisé : ${BOLD}${DISK_USED}${NC} (${DISK_PCT}%) $(status_badge "$DISK_PCT" 75 88)"
echo -e "  • Espace libre   : ${GREEN}${BOLD}${DISK_AVAIL}${NC}"

if command -v docker >/dev/null 2>&1; then
  echo -e "\n  ${BOLD}Détail espace Docker :${NC}"
  docker system df 2>/dev/null | sed 's/^/    /'
fi

# ------------------------------------------------------------------------------
# 4. CONTENEURS DOCKER
# ------------------------------------------------------------------------------
if command -v docker >/dev/null 2>&1; then
  print_header "4. CONTENEURS DOCKER (ACTIFS & TOP MÉMOIRE)"
  RUNNING=$(docker ps -q | wc -l)
  STOPPED=$(docker ps -a --filter "status=exited" --filter "status=dead" -q | wc -l)
  echo -e "  • Conteneurs actifs : ${GREEN}${BOLD}${RUNNING}${NC}  |  Arrêtés/Erreur : $([ "$STOPPED" -gt 0 ] && echo "${YELLOW}${BOLD}${STOPPED}${NC}" || echo "${GREEN}0${NC}")"

  if [ "$STOPPED" -gt 0 ]; then
    echo -e "\n  ${YELLOW}${BOLD}Conteneurs arrêtés :${NC}"
    docker ps -a --filter "status=exited" --filter "status=dead" --format "    - {{.Names}} ({{.Status}})"
  fi

  echo -e "\n  ${BOLD}Top 10 conteneurs les plus gourmands en RAM :${NC}"
  docker stats --no-stream --format "table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.MemPerc}}" \
    | (read -r header; echo "    $header"; sort -k4 -hr | head -n 10 | sed 's/^/    /')
fi

# ------------------------------------------------------------------------------
# 5. VERDICT & RECOMMANDATIONS
# ------------------------------------------------------------------------------
print_header "5. VERDICT RAPIDE"
ISSUES=0

if [ "$MEM_AVAIL_MB" -lt 1024 ]; then
  echo -e "  ${RED}✘ Moins de 1 Go de RAM disponible : évitez d'ajouter de nouveaux services lourds.${NC}"
  ISSUES=$((ISSUES + 1))
else
  echo -e "  ${GREEN}✔ RAM confortable (${MEM_AVAIL_MB} Mo disponibles) pour vos sites et SIG-EBJP.${NC}"
fi

if [ "$DISK_PCT" -ge 80 ]; then
  echo -e "  ${YELLOW}⚠ Disque à ${DISK_PCT}% : pensez à nettoyer Docker (docker image prune) et externaliser vos backups.${NC}"
  ISSUES=$((ISSUES + 1))
else
  echo -e "  ${GREEN}✔ Espace disque sain (${DISK_AVAIL} libres) pour les applications et les sauvegardes.${NC}"
fi

if [ "$CPU_PCT" -ge 75 ]; then
  echo -e "  ${YELLOW}⚠ Charge CPU élevée (${LOAD_1}) en ce moment.${NC}"
  ISSUES=$((ISSUES + 1))
else
  echo -e "  ${GREEN}✔ CPU fluide (charge ${LOAD_1} sur ${CORES} cœurs).${NC}"
fi

echo ""

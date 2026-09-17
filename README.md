# SIG-EBJP — Système d'Information et de Gestion de l'Église

**Application officielle de gestion pour l'Église Baptiste Jérusalem de Pignon (EBJP), Haïti.**

Conçue pour un usage intuitif et fluide sur mobile et ordinateur, capable de fonctionner avec une connexion internet instable ou sur réseau local fermé sans dépendances payantes tierces.

---

## Sommaire

1. [Stack Technique](#1-stack-technique)
2. [Rôles et Matrice des Permissions](#2-rôles-et-matrice-des-permissions)
3. [Installation en Développement Local](#3-installation-en-développement-local)
4. [Procédures de Déploiement (3 Options)](#4-procédures-de-déploiement-3-options)
   - [Option 1 : Serveur Dédié / VPS Linux (Accès Internet)](#option-1--serveur-dédié--vps-linux-accès-internet)
   - [Option 2 : Hébergement Prestataire Tiers / PaaS (Railway, Render)](#option-2--hébergement-prestataire-tiers--paas-railway-render)
   - [Option 3 : Déploiement Local sur PC du Secrétariat (Réseau Local / LAN fermé)](#option-3--déploiement-local-sur-pc-du-secrétariat-réseau-local--lan-fermé)
5. [Sauvegarde et Restauration de la Base de Données](#5-sauvegarde-et-restauration-de-la-base-de-données)
6. [Jeu de Données de Démonstration (Seed) & Comptes de Test](#6-jeu-de-données-de-démonstration-seed--comptes-de-test)
7. [Fonctionnalités Clés Implémentées](#7-fonctionnalités-clés-implémentées)

---

## 1. Stack Technique

- **Framework** : Next.js 14+ (App Router), React 18, TypeScript strict.
- **Base de données** : PostgreSQL 16+.
- **ORM** : Prisma 5 (schéma typé, migrations, seed automatisé).
- **Authentification** : NextAuth.js avec fournisseur *Credentials* (email ou téléphone + mot de passe haché par bcrypt), sessions JWT sécurisées.
- **Interface & Style** : Tailwind CSS, conception mobile-first réactive et soignée.
- **Carte numérique** : Génération de badges avec QR Code haute résolution et export Canvas PNG / Impression PDF format badge.
- **Stockage de fichiers / photos** : Abstraction agnostic via variable `STORAGE_PROVIDER=local` (système de fichiers local) ou `STORAGE_PROVIDER=s3` (compatible S3, MinIO, Cloudflare R2).
- **Conteneurisation** : `Dockerfile` multi-stage optimisé (standalone) + `docker-compose.yml`.

---

## 2. Rôles et Matrice des Permissions

L'application applique un cloisonnement strict des accès :

| Fonctionnalité / Données | Pasteur / Comité (`PASTOR_COUNCIL`) | Secrétariat (`SECRETARY`) | Responsable Ministère (`MINISTRY_LEADER`) | Membre (`MEMBER`) |
| :--- | :---: | :---: | :---: | :---: |
| **Tableau de bord exécutif & KPIs** |  Complet |  Partiel / Cultes |  Stats de son groupe |  Mon Espace |
| **Dossiers membres adultes** |  Lecture / Écriture |  Lecture / Écriture |  Membres de son groupe uniquement |  Mon profil uniquement |
| **Dossiers des mineurs (< 18 ans)** |  Accès complet | ❌ **Strictement bloqué** | ❌ **Strictement bloqué** |  Parents déclarés uniquement |
| **Notes de suivi pastoral confidentielles** |  Création & Lecture | ❌ **Strictement masqué** | ❌ **Strictement masqué** | ❌ **Strictement masqué** |
| **Auto-pointage au culte (en ligne)** |  Oui |  Oui |  Oui |  Oui (pendant le culte) |
| **Appel manuel des présences** |  Oui |  Oui |  Au sein de son ministère | ❌ Non |
| **Alertes d'absences (3+ consécutives)** |  Traitement pastoral |  Visualisation | ❌ Non | ❌ Non |
| **Génération / Téléchargement carte QR** |  Tous les membres |  Tous les membres | ❌ Non |  Sa propre carte |
| **Planning liturgique des cultes** |  Gestion totale |  Gestion courante |  Lecture & Assignations |  Rappel personnalisé si assigné |
| **Demandes de prière reçues** |  Toutes (y compris secrètes) |  Non-confidentielles | ❌ Non |  Dépôt de ses requêtes |
| **Demandes d'attestations / certificats** |  Supervision |  Traitement / Validation | ❌ Non |  Dépôt de demandes |
| **Import en masse CSV / Excel (registres)**|  Oui |  Oui | ❌ Non | ❌ Non |

> **Règle stricte de protection des mineurs :** Aucun compte utilisateur autonome ne peut être créé avant 18 ans. Le dossier d'un mineur n'est consultable que par le Pasteur/Comité ou ses parents déclarés dans le foyer familial.

---

## 3. Installation en Développement Local

### Prérequis
- Node.js 18+ ou 20+
- Une instance PostgreSQL en cours d'exécution (en local ou via Docker)

### Étapes
```bash
# 1. Cloner le dépôt et se placer dans le dossier
cd ebj

# 2. Installer les dépendances
npm install

# 3. Configurer l'environnement
cp .env.example .env
# Éditer .env pour renseigner l'URL de votre base PostgreSQL

# 4. Initialiser la base de données et charger les données de test
npm run db:setup
# (équivaut à : npx prisma generate && npx prisma db push && npm run prisma:seed)

# 5. Démarrer le serveur de développement
npm run dev
```

L'application est immédiatement accessible à l'adresse : [http://localhost:3000](http://localhost:3000).

---

## 4. Procédures de Déploiement (3 Options)

### Option 1 : Serveur Dédié / VPS Linux (Accès Internet)
*Idéal pour un VPS loué (Ubuntu 22.04 / Debian 12 avec Docker et Docker Compose).*

1. **Installer Docker et Docker Compose sur le VPS :**
   ```bash
   sudo apt update && sudo apt install -y docker.io docker-compose git
   sudo systemctl enable --now docker
   ```

2. **Déployer le code source :**
   ```bash
   git clone <URL_DU_DEPOT> /opt/sig-ebjp
   cd /opt/sig-ebjp
   ```

3. **Créer le fichier de production `.env` :**
   ```bash
   cat << 'EOF' > .env
   POSTGRES_USER=ebjp_admin
   POSTGRES_PASSWORD=VotreSuperMotDePasse2026!
   POSTGRES_DB=ebjp_production
   NEXTAUTH_SECRET=GenererUnSecretAleatoireAvec_openssl_rand_base64_32
   NEXTAUTH_URL=https://ebjpignon.org
   STORAGE_PROVIDER=local
   LOCAL_UPLOAD_DIR=/app/public/uploads
   ABSENCE_ALERT_THRESHOLD=3
   EOF
   ```

4. **Lancer les conteneurs et initialiser la base :**
   ```bash
   docker-compose up -d --build
   docker exec -it ebjp_app npx prisma db push
   docker exec -it ebjp_app npm run prisma:seed
   ```

5. **Exposer via Caddy ou Nginx (HTTPS automatique Let's Encrypt) :**
   ```caddy
   # /etc/caddy/Caddyfile
   ebjpignon.org {
       reverse_proxy localhost:3000
   }
   ```
   ```bash
   sudo systemctl reload caddy
   ```

---

### Option 2 : Hébergement Prestataire Tiers / PaaS (Railway, Render)
*Déploiement 100% managé sans gestion de système Linux.*

1. **Sur Railway ou Render :**
   - Créez un nouveau projet.
   - Ajoutez un service de base de données **PostgreSQL**.
   - Notez la variable fournie `DATABASE_URL` (ex: `postgresql://user:pass@host:5432/railway`).

2. **Connectez le dépôt GitHub de l'application SIG-EBJP.**

3. **Définissez les variables d'environnement dans le tableau de bord PaaS :**
   - `DATABASE_URL` = `<URL fournie par le PaaS>`
   - `NEXTAUTH_SECRET` = `<Clé secrète de 32 caractères>`
   - `NEXTAUTH_URL` = `https://<votre-app>.up.railway.app`
   - `STORAGE_PROVIDER` = `local` (ou `s3` avec Cloudflare R2 / AWS S3)
   - `ABSENCE_ALERT_THRESHOLD` = `3`

4. **Commande de Build :**
   ```bash
   npm install && npx prisma generate && npm run build
   ```

5. **Commande de Démarrage :**
   ```bash
   npx prisma db push && npm run prisma:seed && npm start
   ```

---

### Option 3 : Déploiement Local sur PC du Secrétariat (Réseau Local / LAN fermé)
*Pour un fonctionnement autonome sans accès internet ni nom de domaine ni certificat payant.*

L'application et PostgreSQL tournent sur un ordinateur dédié connecté au routeur WiFi/Ethernet du secrétariat de l'église.

1. **Installer Docker Desktop ou PostgreSQL + Node.js sur le PC de l'église (Windows ou Linux).**

2. **Configurer l'IP locale du PC (ex: `192.168.1.50`) dans le fichier `.env` :**
   ```env
   DATABASE_URL="postgresql://ebjp_user:ebjp_password@localhost:5432/ebjp_db?schema=public"
   NEXTAUTH_SECRET="secret-local-ebjp-pignon-2026"
   NEXTAUTH_URL="http://192.168.1.50:3000"
   STORAGE_PROVIDER="local"
   LOCAL_UPLOAD_DIR="./public/uploads"
   ABSENCE_ALERT_THRESHOLD="3"
   ```

3. **Lancement en un clic avec Docker Compose :**
   ```bash
   docker-compose up -d
   docker exec -it ebjp_app npx prisma db push
   docker exec -it ebjp_app npm run prisma:seed
   ```
   *Ou sans Docker (avec Node et Postgres natifs) :*
   ```bash
   npm run db:setup
   npm run build
   npm start
   ```

4. **Accès des membres et du secrétariat :**
   - Sur le PC du secrétariat : [http://localhost:3000](http://localhost:3000)
   - Sur les téléphones des membres connectés au WiFi de l'église : `http://192.168.1.50:3000` (aucun domaine ni certificat HTTPS requis sur réseau fermé).

---

## 5. Sauvegarde et Restauration de la Base de Données

Des scripts dédiés multiplateformes sont fournis dans le dossier `scripts/` :

### Sauvegarde manuelle (`pg_dump`)
- **Sous Linux / VPS / Docker :**
  ```bash
  chmod +x ./scripts/backup.sh
  ./scripts/backup.sh
  ```
  *Génère une archive compressée dans `./backups/ebjp_backup_YYYYMMDD_HHMMSS.sql.gz`.*

- **Sous Windows :**
  Double-cliquez sur `scripts\backup.bat` ou exécutez dans l'invite de commande :
  ```cmd
  scripts\backup.bat
  ```

### Restauration (`pg_restore` / `psql`)
- **Sous Linux / VPS :**
  ```bash
  chmod +x ./scripts/restore.sh
  ./scripts/restore.sh ./backups/ebjp_backup_20260917_120000.sql.gz
  ```

- **Sous Windows :**
  ```cmd
  scripts\restore.bat backups\ebjp_backup_20260917_120000.sql
  ```

---

## 6. Jeu de Données de Démonstration (Seed) & Comptes de Test

La base de démonstration génère **30 membres réalistes** de Pignon (familles Jean-Baptiste, Pierre-Louis, Saint-Fleur, Desrosiers, Charles...), des ministères, l'historique des cultes récents et des alertes d'absence.

Vous pouvez vous connecter immédiatement avec ces 4 comptes :

| Rôle | Email de connexion | Téléphone alternatif | Mot de passe | Description |
| :--- | :--- | :--- | :--- | :--- |
| **Pasteur / Comité** | `pasteur@ebjpignon.org` | `+509 3700-1111` | `Pasteur2026!` | Direction, toutes les notes pastorales secrètes, alertes d'absence, dashboard. |
| **Secrétariat** | `secretariat@ebjpignon.org` | `+509 3700-2222` | `Secretariat2026!` | Fiches membres, familles, appel manuel, attestations, cartes. Notes confidentielles masquées. |
| **Resp. Ministère** | `jeunesse@ebjpignon.org` | `+509 3700-3333` | `Jeunesse2026!` | Présidence JEP. Accès strictement limité aux jeunes de son groupe. |
| **Membre** | `jean.baptiste@ebjpignon.org` | `+509 3700-4444` | `Membre2026!` | Espace personnel, auto-pointage de présence, carte QR, prières, annuaire. |

---

## 7. Fonctionnalités Clés Implémentées

1. **Auto-Pointage de Présence SANS scanner** : Un bouton vert *"Je suis présent(e)"* s'active dynamiquement sur le téléphone du membre pendant la fenêtre horaire du culte.
2. **Appel Rapide du Secrétariat** : Grille avec recherche instantanée pour cocher les présences des membres sans téléphone en 1 clic.
3. **Moteur d'Alerte d'Absence Pastorale** : Détecte automatiquement les fidèles ayant manqué 3 cultes consécutifs et génère une fiche de suivi pour visite diaconale.
4. **Carte Numérique avec QR Code** : Badge officiel EBJP avec photo, matricule, date de baptême et QR code sécurisé. Téléchargeable en image PNG ou imprimable au format badge.
5. **Vue Famille Dynamique** : Lier automatiquement parents, enfants et fratrie avec protection des dossiers mineurs (< 18 ans).
6. **Suivi des Anniversaires** : Widget prioritaire d'anniversaires du jour sur le tableau de bord + bannière personnalisée affichée au membre le jour de sa fête.
7. **Planning Liturgique** : Organisation des prédicateurs, louange, sonorisation et rappel automatique à la connexion.
8. **Outil de Migration CSV / Excel** : Modèle de tableau téléchargeable avec détection de doublons et rapport d'anomalies.

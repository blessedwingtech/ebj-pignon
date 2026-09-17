@echo off
REM ==============================================================================
REM SIG-EBJP — Script de Sauvegarde PostgreSQL (Windows Local)
REM ==============================================================================

setlocal enabledelayedexpansion

set BACKUP_DIR=.\backups
if not exist "%BACKUP_DIR%" mkdir "%BACKUP_DIR%"

for /f "tokens=2-4 delims=/ " %%a in ('date /t') do (set mydate=%%c%%a%%b)
for /f "tokens=1-2 delims=/:" %%a in ('time /t') do (set mytime=%%a%%b)
set DATE_STR=%mydate%_%mytime%
set BACKUP_FILE=%BACKUP_DIR%\ebjp_backup_%DATE_STR%.sql

echo =========================================================
echo  SIG-EBJP : Sauvegarde de la Base de Donnees
echo =========================================================
echo Date : %DATE_STR%
echo Destination : %BACKUP_FILE%

docker ps | findstr /i "ebjp_postgres" >nul
if %ERRORLEVEL% equ 0 (
    echo Sauvegarde via Docker container 'ebjp_postgres'...
    docker exec -t ebjp_postgres pg_dump -U ebjp_user -d ebjp_db > "%BACKUP_FILE%"
) else (
    echo Sauvegarde via commande pg_dump locale...
    pg_dump -U ebjp_user -d ebjp_db -f "%BACKUP_FILE%"
)

if %ERRORLEVEL% equ 0 (
    echo [SUCCES] La sauvegarde a ete creee avec succes : %BACKUP_FILE%
) else (
    echo [ERREUR] Echec de la sauvegarde.
)

pause

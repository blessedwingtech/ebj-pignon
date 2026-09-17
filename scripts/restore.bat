@echo off
REM ==============================================================================
REM SIG-EBJP — Script de Restauration PostgreSQL (Windows Local)
REM ==============================================================================

if "%~1"=="" (
    echo Usage: scripts\restore.bat chemin_vers_backup.sql
    goto :eof
)

set BACKUP_FILE=%~1

if not exist "%BACKUP_FILE%" (
    echo [ERREUR] Le fichier "%BACKUP_FILE%" n'existe pas.
    goto :eof
)

echo =========================================================
echo  ATTENTION : Restauration de la Base de Donnees EBJP
echo  Cette operation ecrasera les donnees courantes.
echo =========================================================
set /p CONFIRM=Confirmez-vous la restauration ? (O/N) : 
if /i not "%CONFIRM%"=="O" (
    echo Restauration annulee.
    goto :eof
)

docker ps | findstr /i "ebjp_postgres" >nul
if %ERRORLEVEL% equ 0 (
    echo Restauration via Docker container 'ebjp_postgres'...
    type "%BACKUP_FILE%" | docker exec -i ebjp_postgres psql -U ebjp_user -d ebjp_db
) else (
    echo Restauration via commande psql locale...
    psql -U ebjp_user -d ebjp_db -f "%BACKUP_FILE%"
)

if %ERRORLEVEL% equ 0 (
    echo [SUCCES] La base de donnees a ete restauree avec succes !
) else (
    echo [ERREUR] Echec lors de la restauration.
)

pause

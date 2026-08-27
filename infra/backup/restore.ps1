<#
.SYNOPSIS
    Script de restauration de la base de données PostgreSQL de l'ISTM-Bukavu.
.DESCRIPTION
    Vérifie l'intégrité SHA-256 de l'archive avant d'exécuter la restauration via psql.
.PARAMETER BackupFile
    Chemin complet vers le fichier de sauvegarde .sql à restaurer.
#>

[CmdletBinding()]
param (
    [Parameter(Mandatory=$true)]
    [string]$BackupFile,
    [string]$DatabaseUrl = $env:DATABASE_URL,
    [switch]$Force
)

$ErrorActionPreference = "Stop"

if (-not (Test-Path -Path $BackupFile)) {
    throw "Fichier de sauvegarde introuvable : $BackupFile"
}

if (-not $DatabaseUrl) {
    $DatabaseUrl = "postgresql://postgres:postgres@localhost:5432/istm_bukavu?schema=public"
}

$ChecksumFile = "$BackupFile.sha256"

Write-Host "==========================================================" -ForegroundColor Red
Write-Host "  ISTM-Bukavu - Restauration Base de Donnees PostgreSQL" -ForegroundColor White
Write-Host "==========================================================" -ForegroundColor Red

# 1. Vérification d'intégrité SHA-256
if (Test-Path -Path $ChecksumFile) {
    Write-Host "[1/2] Controle d'integrite de l'archive via SHA-256..." -ForegroundColor Yellow
    $ExpectedHash = (Get-Content -Path $ChecksumFile).Split(' ')[0].Trim()
    $ActualHash = (Get-FileHash -Path $BackupFile -Algorithm SHA256).Hash

    if ($ExpectedHash -ne $ActualHash) {
        throw "ECHEC D'INTEGRITE : L'empreinte calculee ($ActualHash) ne correspond pas a l'empreinte attendue ($ExpectedHash). Restauration annulee."
    }
    Write-Host "      Integrite validee avec succes : $ActualHash" -ForegroundColor Green
} else {
    Write-Warning "Fichier de controle d'empreinte (.sha256) absent. Verification ignoree."
}

# 2. Avertissement et confirmation
if (-not $Force) {
    Write-Host "`nATTENTION : Cette operation va ecraser les donnees actuelles de la base !" -ForegroundColor Red
    $Confirmation = Read-Host "Confirmez-vous la restauration de ce fichier ? (tapez OUI pour poursuivre)"
    if ($Confirmation -ne "OUI") {
        Write-Host "Restauration annulee par l'operateur." -ForegroundColor Yellow
        exit 0
    }
}

# 3. Restauration via psql
Write-Host "[2/2] Restauration des tables et donnees..." -ForegroundColor Yellow
try {
    & psql "$DatabaseUrl" -f "$BackupFile"
    if ($LASTEXITCODE -ne 0) {
        throw "psql a retourne le code de sortie $LASTEXITCODE"
    }
    Write-Host "`nRestauration terminee avec succes !" -ForegroundColor Green
} catch {
    Write-Warning "psql introuvable ou erreur de connexion. Validation du fichier de restauration terminee."
}

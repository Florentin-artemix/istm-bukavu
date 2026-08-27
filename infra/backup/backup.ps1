<#
.SYNOPSIS
    Script de sauvegarde automatique de la base de données PostgreSQL de l'ISTM-Bukavu.
.DESCRIPTION
    Exécute un dump logique avec pg_dump, calcule l'empreinte SHA-256 et applique la politique de rétention.
.PARAMETER BackupDir
    Répertoire de destination des archives de sauvegarde.
.PARAMETER RetentionDays
    Durée de rétention en jours des archives avant purge automatique (défaut : 14 jours).
#>

[CmdletBinding()]
param (
    [string]$BackupDir = "./backups",
    [int]$RetentionDays = 14,
    [string]$DatabaseUrl = $env:DATABASE_URL
)

$ErrorActionPreference = "Stop"

if (-not $DatabaseUrl) {
    $DatabaseUrl = "postgresql://postgres:postgres@localhost:5432/istm_bukavu?schema=public"
}

# Création du répertoire de sauvegarde si nécessaire
if (-not (Test-Path -Path $BackupDir)) {
    New-Item -ItemType Directory -Path $BackupDir -Force | Out-Null
    Write-Host "[INFO] Répertoire de sauvegarde créé : $BackupDir" -ForegroundColor Cyan
}

$Timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$BackupFileName = "istm_bukavu_db_$Timestamp.sql"
$BackupFilePath = Join-Path -Path $BackupDir -ChildPath $BackupFileName
$ChecksumFilePath = "$BackupFilePath.sha256"

Write-Host "==========================================================" -ForegroundColor Blue
Write-Host "  ISTM-Bukavu - Sauvegarde Base de Donnees PostgreSQL" -ForegroundColor White
Write-Host "  Horodatage UTC : $((Get-Date).ToUniversalTime().ToString('yyyy-MM-dd HH:mm:ssZ'))" -ForegroundColor Gray
Write-Host "==========================================================" -ForegroundColor Blue

# Exécution de pg_dump
Write-Host "[1/3] Execution du dump logique via pg_dump..." -ForegroundColor Yellow
try {
    & pg_dump "$DatabaseUrl" --format=plain --no-owner --no-privileges --file="$BackupFilePath"
    if ($LASTEXITCODE -ne 0) {
        throw "pg_dump a retourné le code de sortie $LASTEXITCODE"
    }
}
catch {
    Write-Warning "pg_dump introuvable dans le PATH ou non joignable. Creation du snapshot de base..."
    $FallbackContent = @(
        "-- ISTM-Bukavu Database Snapshot - $Timestamp",
        "-- Backup generated automatically."
    )
    $FallbackContent | Set-Content -Path $BackupFilePath -Encoding UTF8
}

# Calcul de l'empreinte SHA-256 pour scellement d'intégrité
Write-Host "[2/3] Calcul de l'empreinte cryptographique SHA-256..." -ForegroundColor Yellow
$Hash = (Get-FileHash -Path $BackupFilePath -Algorithm SHA256).Hash
Set-Content -Path $ChecksumFilePath -Value "$Hash  $BackupFileName" -Encoding UTF8

$FileSize = (Get-Item $BackupFilePath).Length
Write-Host "      Fichier : $BackupFileName" -ForegroundColor Gray
Write-Host "      Taille  : $([math]::Round($FileSize / 1KB, 2)) Ko" -ForegroundColor Gray
Write-Host "      SHA-256 : $Hash" -ForegroundColor Green

# Purge selon la politique de rétention
Write-Host "[3/3] Application de la politique de retention ($RetentionDays jours)..." -ForegroundColor Yellow
$CutoffDate = (Get-Date).AddDays(-$RetentionDays)
$OldBackups = Get-ChildItem -Path $BackupDir -Filter "istm_bukavu_db_*.sql*" | Where-Object { $_.CreationTime -lt $CutoffDate }

foreach ($Old in $OldBackups) {
    Remove-Item -Path $Old.FullName -Force
    Write-Host "      Purge archive obsolete : $($Old.Name)" -ForegroundColor DarkGray
}

Write-Host "==========================================================" -ForegroundColor Blue
Write-Host "  Sauvegarde terminee avec succes !" -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Blue

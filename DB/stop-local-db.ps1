# Stops the local dev MySQL + Redis processes started by start-local-db.ps1.
$ErrorActionPreference = "SilentlyContinue"

Get-Process mysqld -ErrorAction SilentlyContinue | Stop-Process -Force
Get-Process redis-server -ErrorAction SilentlyContinue | Stop-Process -Force

Write-Host "Stopped MySQL and Redis (if they were running)."

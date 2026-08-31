# Starts the local dev MySQL + Redis processes this project uses.
# Neither is installed as a Windows Service (that needs admin rights this
# machine's shell doesn't have) — they're plain background processes, so
# they need to be (re)started after every reboot. Run from anywhere:
#   powershell -File Backend/scripts/start-local-db.ps1

$ErrorActionPreference = "Stop"

$mysqlBin = "C:\Program Files\MySQL\MySQL Server 8.4\bin"
$mysqlIni = "C:\Users\Sani\.local-dev-db\my-financcfy.ini"
$redisDir = "C:\Users\Sani\AppData\Local\Microsoft\WinGet\Packages\taizod1024.redis-windows-fork_Microsoft.Winget.Source_8wekyb3d8bbwe\Redis-8.10.1-Windows-x64-msys2"
$redisData = "C:\Users\Sani\.local-dev-db\redis-financcfy"

if (Get-NetTCPConnection -LocalPort 3306 -ErrorAction SilentlyContinue) {
    Write-Host "MySQL already running on port 3306."
} else {
    Start-Process -FilePath "$mysqlBin\mysqld.exe" -ArgumentList "--defaults-file=`"$mysqlIni`"" -WindowStyle Hidden
    Write-Host "Started MySQL (port 3306)."
}

if (Get-NetTCPConnection -LocalPort 6379 -ErrorAction SilentlyContinue) {
    Write-Host "Redis already running on port 6379."
} else {
    Start-Process -FilePath "$redisDir\redis-server.exe" -ArgumentList "--port 6379 --bind 127.0.0.1 --dir `"$redisData`"" -WindowStyle Hidden -WorkingDirectory $redisDir
    Write-Host "Started Redis (port 6379)."
}

Start-Sleep -Seconds 2
Write-Host ""
$mysqlStatus = if (Get-NetTCPConnection -LocalPort 3306 -ErrorAction SilentlyContinue) { "up" } else { "FAILED" }
$redisStatus = if (Get-NetTCPConnection -LocalPort 6379 -ErrorAction SilentlyContinue) { "up" } else { "FAILED" }
Write-Host "MySQL: $mysqlStatus"
Write-Host "Redis: $redisStatus"

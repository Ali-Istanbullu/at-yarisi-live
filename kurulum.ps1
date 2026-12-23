# At Yarışı: kurulum. KUR.bat çalıştırır. Tekrar çalıştırmak güvenlidir.
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
function Adim([string]$m) { Write-Host "`n==> $m" -ForegroundColor Cyan }
function Var([string]$c) { [bool](Get-Command $c -ErrorAction SilentlyContinue) }

Adim "Node.js"
if (-not (Var node)) {
  if (-not (Var winget)) { throw "winget yok. nodejs.org'dan LTS sürümünü kur, sonra KUR.bat'ı tekrar çalıştır." }
  winget install --id OpenJS.NodeJS.LTS -e --accept-source-agreements --accept-package-agreements
  $env:Path = [Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [Environment]::GetEnvironmentVariable("Path", "User")
}
if ([int]((node -v).TrimStart("v").Split(".")[0]) -lt 22) { throw "Node.js 22 veya üstü gerekli, bulunan: $(node -v)" }
Write-Host "Node.js $(node -v) hazır"

Adim "Paketler"
npm.cmd ci --no-audit --no-fund
if ($LASTEXITCODE -ne 0) { throw "npm ci başarısız oldu; yukarıdaki hatayı gönder." }

Adim "TikTok hesabı"
if (Test-Path "veri\ayar.json") {
  Write-Host "Ayar zaten var, dokunulmadı."
} else {
  $k = (Read-Host "Yayını açan TikTok kullanıcı adı (@ olmadan)").Trim().TrimStart("@")
  New-Item -ItemType Directory -Force "veri" | Out-Null
  [IO.File]::WriteAllText((Join-Path $PSScriptRoot "veri\ayar.json"), (@{ kullanici = $k } | ConvertTo-Json), (New-Object Text.UTF8Encoding $false))
}

Adim "Masaüstü kısayolu"
$s = (New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path ([Environment]::GetFolderPath("Desktop")) "At Yarisi Yayin.lnk"))
$s.TargetPath = Join-Path $PSScriptRoot "BASLAT.bat"
$s.WorkingDirectory = $PSScriptRoot
$s.Save()
Write-Host "`nKurulum tamam. Önce TEST.bat ile dene, yayın için masaüstündeki 'At Yarisi Yayin' kısayolunu aç." -ForegroundColor Green

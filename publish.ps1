$ErrorActionPreference = 'Continue'
Set-Location 'D:\Desk\portfolio'
Write-Host ''
Write-Host '== 1/4 git add -A =='
git status --short
git add -A
$ts = Get-Date -Format 'yyyyMMdd_HHmmss'
Write-Host '== 2/4 commit + push =='
git commit -m "site update $ts"
if ($LASTEXITCODE -ne 0) { Write-Host 'Nothing new to commit (or commit failed). Still trying push...' }
git push origin main
if ($LASTEXITCODE -ne 0) {
  Write-Host 'PUSH FAILED - check network, then run: git push origin main'
  Read-Host 'Press Enter to close'
  exit 1
}
Write-Host '== 3/4 waiting for GitHub Pages deploy =='
$url = 'https://xuxiansheng336.github.io/portfolio/'
$ok = $false
for ($i = 1; $i -le 9; $i++) {
  Start-Sleep -Seconds 20
  try {
    $r = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 15
    if ($r.StatusCode -eq 200) { Write-Host ("check {0}: HTTP 200 OK" -f $i); $ok = $true; break }
  } catch {
    Write-Host ("check {0}: not reachable yet" -f $i)
  }
}
Write-Host '== 4/4 result =='
if ($ok) {
  Write-Host 'GitHub Pages is up (HTTP 200). Deploy lands in about 1 minute; press Ctrl+F5 to see new content.'
} else {
  Write-Host 'No HTTP 200 within about 3 minutes. It may still be deploying - open this URL manually later:'
  Write-Host $url
}
Read-Host 'Press Enter to close'

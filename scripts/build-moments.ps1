# 本地合并动态：moments\*.json -> assets\moments.json + assets\moments.js
# 用法：双击 scripts\合并动态.bat，或在本目录用 PowerShell 运行：.\build-moments.ps1
# 说明：和 GitHub Actions 里的 scripts/build_moments.py 规则一致（按日期倒序、跳过 _ 开头、写错就停）。
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$src = Join-Path $root 'moments'
$outJson = Join-Path $root 'assets\moments.json'
$outJs = Join-Path $root 'assets\moments.js'
if (-not (Test-Path $src)) { Write-Host ('找不到 moments 目录：' + $src) -ForegroundColor Red; exit 1 }

$items = New-Object System.Collections.ArrayList
$errors = New-Object System.Collections.ArrayList
foreach ($f in Get-ChildItem -Path $src -Filter *.json | Sort-Object Name) {
  if ($f.Name.StartsWith('_')) { continue }
  try {
    $raw = Get-Content -Path $f.FullName -Raw -Encoding UTF8
    $d = $raw | ConvertFrom-Json
  } catch {
    [void]$errors.Add($f.Name + '：JSON 格式不对（' + $_.Exception.Message + '）')
    continue
  }
  if ($null -eq $d -or $d -is [array]) { [void]$errors.Add($f.Name + '：内容要用 { } 包成一个对象'); continue }
  $media = New-Object System.Collections.ArrayList
  foreach ($v in @($d.image, $d.images)) {
    if ($null -eq $v) { continue }
    if ($v -is [string]) { if ($v.Trim()) { [void]$media.Add($v.Trim()) } }
    else { foreach ($x in @($v)) { if ($null -ne $x -and ([string]$x).Trim()) { [void]$media.Add(([string]$x).Trim()) } } }
  }
  $item = [ordered]@{
    date  = [string]$d.date
    tag   = [string]$d.tag
    title = [string]$d.title
    body  = [string]$d.body
  }
  if ($media.Count -gt 0) {
    # CMS 写出的 /assets/uploads/x.jpg 是域名根路径，项目页会 404，统一改成相对路径
    $item['images'] = @($media | ForEach-Object {
      $u = ([string]$_).Trim().Replace('\', '/')
      if ($u -match '^https?://') { $u } else { $u = $u -replace '^/+', ''; $u -replace '^portfolio/', '' }
    })
  }
  [void]$items.Add([pscustomobject]$item)
}
if ($errors.Count -gt 0) {
  Write-Host '有文件格式不对，已停止合并：' -ForegroundColor Red
  $errors | ForEach-Object { Write-Host (' - ' + $_) -ForegroundColor Red }
  exit 1
}
$sorted = @($items | Sort-Object -Property date -Descending)
$updated = (Get-Date).ToString('yyyy-MM-dd HH:mm')
$data = [ordered]@{ updated = $updated; items = [object[]]$sorted }
$json = ConvertTo-Json -InputObject $data -Depth 8
$js = "/* 由 scripts/build-moments.ps1 生成，请不要直接改这个文件 */`r`nwindow.MOMENTS_DATA = " + $json + ";`r`n"
$utf8 = New-Object System.Text.UTF8Encoding($false)
[IO.File]::WriteAllText($outJson, $json, $utf8)
[IO.File]::WriteAllText($outJs, $js, $utf8)
Write-Host ('OK：' + $sorted.Count + ' 条动态 -> assets\moments.json + assets\moments.js') -ForegroundColor Green

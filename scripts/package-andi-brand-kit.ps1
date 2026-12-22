param(
  [string]$OutputRoot = (Join-Path (Split-Path -Parent $PSScriptRoot) '..\outputs')
)

$ErrorActionPreference = 'Stop'
$workspace = Split-Path -Parent $PSScriptRoot
$brandRoot = Join-Path $workspace 'docs\brand\andi'
$publicRoot = Join-Path $workspace 'public\brand\andi'
$packageName = 'ANDI-Brand-Kit-v1.1.0'
$stage = Join-Path $OutputRoot $packageName
$zip = Join-Path $OutputRoot "$packageName.zip"

if ((Test-Path -LiteralPath $stage) -or (Test-Path -LiteralPath $zip)) {
  throw "El paquete ya existe: $packageName. Muévalo o cambie la versión antes de volver a generarlo."
}

New-Item -ItemType Directory -Path $stage -Force | Out-Null

foreach ($directory in @(
  'maestros\referencia',
  'maestros\acciones',
  'maestros\expresiones',
  'maestros\vistas',
  'maestros\portal-estados',
  'maestros\frontal-y-grises',
  'app\poses',
  'app\vistas',
  'app\portal',
  'app\iconos',
  'juego',
  'documentacion'
)) {
  New-Item -ItemType Directory -Path (Join-Path $stage $directory) -Force | Out-Null
}

Copy-Item -LiteralPath (Join-Path $brandRoot 'README.md') -Destination $stage
Copy-Item -LiteralPath (Join-Path $brandRoot 'GUIA-DE-USO.md') -Destination $stage
Copy-Item -LiteralPath (Join-Path $brandRoot 'manifest.json') -Destination $stage
Copy-Item -LiteralPath (Join-Path $brandRoot 'integracion\INTEGRACION.md') -Destination (Join-Path $stage 'documentacion')

Copy-Item -Path (Join-Path $brandRoot 'referencia\*') -Destination (Join-Path $stage 'maestros\referencia')
Copy-Item -Path (Join-Path $brandRoot 'acciones\*') -Destination (Join-Path $stage 'maestros\acciones')
Copy-Item -Path (Join-Path $brandRoot 'expresiones\*') -Destination (Join-Path $stage 'maestros\expresiones')
Copy-Item -Path (Join-Path $brandRoot 'vistas\*') -Destination (Join-Path $stage 'maestros\vistas')
Copy-Item -Path (Join-Path $brandRoot 'portal-estados\*') -Destination (Join-Path $stage 'maestros\portal-estados')
Copy-Item -Path (Join-Path $brandRoot 'png\*') -Destination (Join-Path $stage 'maestros\frontal-y-grises')

Copy-Item -Recurse -Path (Join-Path $brandRoot 'exports\poses\*') -Destination (Join-Path $stage 'app\poses')
Copy-Item -Recurse -Path (Join-Path $brandRoot 'exports\vistas\*') -Destination (Join-Path $stage 'app\vistas')
Copy-Item -Recurse -Path (Join-Path $brandRoot 'exports\portal\*') -Destination (Join-Path $stage 'app\portal')
Copy-Item -LiteralPath (Join-Path $publicRoot 'andi-app-mark-512.png') -Destination (Join-Path $stage 'app\iconos')
Copy-Item -LiteralPath (Join-Path $publicRoot 'andi-frontal-512-transparent-v2.png') -Destination (Join-Path $stage 'app\iconos')

Copy-Item -LiteralPath (Join-Path $workspace 'public\images\games\trivia-go-andi-card-v1.png') -Destination (Join-Path $stage 'juego')
Copy-Item -LiteralPath (Join-Path $workspace 'public\images\games\trivia-go\andi-adventure-guide-v1.png') -Destination (Join-Path $stage 'juego')
Copy-Item -LiteralPath (Join-Path $workspace 'public\images\games\trivia-go\characters\andi-thinking-question-v1.png') -Destination (Join-Path $stage 'juego')

Compress-Archive -LiteralPath $stage -DestinationPath $zip -CompressionLevel Optimal

$files = Get-ChildItem -Recurse -File $stage
$duplicateGroups = $files | Get-FileHash -Algorithm SHA256 | Group-Object Hash | Where-Object Count -gt 1
if ($duplicateGroups) {
  throw "El paquete contiene duplicados exactos; revise el directorio de preparación antes de distribuirlo."
}

$zipHash = (Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash
[PSCustomObject]@{
  Package = $stage
  Zip = $zip
  Files = $files.Count
  Bytes = ($files | Measure-Object Length -Sum).Sum
  Sha256 = $zipHash
}

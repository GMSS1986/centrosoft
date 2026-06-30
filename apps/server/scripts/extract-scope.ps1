<#
  F2 — Extração do escopo CIGAM (estágio 1 de 2).

  Lê o `.xlsm` (fonte legada) via Excel COM e grava um JSON limpo, já no domínio
  do projeto (Module/Routine), em `.seed/scope-data.json`. O estágio 2
  (`import-scope.ts`) lê esse JSON e popula o MongoDB.

  Windows-only (depende do Excel instalado). Bootstrap único — NÃO é feature do
  produto. Ver docs/plano-implementacao.md (F2).

  Uso:
    pwsh apps/server/scripts/extract-scope.ps1
    pwsh apps/server/scripts/extract-scope.ps1 -XlsmPath "C:\caminho\arquivo.xlsm"
#>
param(
  [string]$XlsmPath = "$PSScriptRoot\..\..\..\Documento de Definição de Escopo CIGAM.xlsm",
  [string]$OutPath  = "$PSScriptRoot\.seed\scope-data.json"
)

$ErrorActionPreference = 'Stop'

if (-not (Test-Path $XlsmPath)) {
  Write-Error "Arquivo .xlsm não encontrado em: $XlsmPath`nPasse o caminho com -XlsmPath."
  exit 1
}

# --- de-para .xlsm -> enums do projeto ---
function Map-ScopeType($v) { if (([string]$v).Trim() -eq 'Extra') { 'extra' } else { 'standard' } }
function Map-Location($v)  { $s = ([string]$v).Trim(); if ($s -eq 'Cliente') { 'onsite' } elseif ($s -eq 'Online') { 'remote' } else { 'remote' } }
function Map-RequiresUser($v) { (([string]$v).Trim() -eq 'Sim') }
function Map-Stage($v) {
  $s = ([string]$v).Trim()
  if ($s -eq '') { return 'parametrizacao' }       # default do model
  switch ($s[0]) {
    '1' { 'levantamento' }
    '2' { 'parametrizacao' }
    '3' { 'treinamento' }
    '4' { 'homologacao' }
    '5' { 'limpeza' }
    '6' { 'golive' }
    '7' { 'golive' }
    default { 'parametrizacao' }                    # '8 - Extra Escopo' e afins
  }
}
function Is-Noise($c3,$c5,$c6,$c7) {
  foreach ($x in @($c3,$c5,$c6,$c7)) { if ((([string]$x).Trim()) -like 'Total*') { return $true } }
  return $false
}
function Num($v) { if ($null -eq $v) { 0 } else { $d = 0.0; if ([double]::TryParse([string]$v, [ref]$d)) { $d } else { 0 } } }

$excel = New-Object -ComObject Excel.Application
$excel.Visible = $false
$excel.DisplayAlerts = $false
$excel.AutomationSecurity = 3   # força desabilitar macros do .xlsm

try {
  $wb = $excel.Workbooks.Open($XlsmPath, 0, $true)   # UpdateLinks=0, ReadOnly=true

  # 1) Mapa módulo -> área funcional (Tipo) a partir de "Escolha os Módulos"
  $areaByModule = @{}
  $wsEsc = $wb.Worksheets.Item('Escolha os Módulos')
  $escData = $wsEsc.Range($wsEsc.Cells(2,1), $wsEsc.Cells(74,3)).Value2
  for ($r = 1; $r -le $escData.GetLength(0); $r++) {
    $tipo = $escData[$r,1]; $mod = $escData[$r,3]
    if ($null -ne $mod -and ([string]$mod).Trim() -ne '') {
      $areaByModule[([string]$mod).Trim()] = (([string]$tipo).Trim())
    }
  }

  # 2) Funcionalidades a partir do consolidado "Módulos3"
  $wsMod = $wb.Worksheets.Item('Módulos3')
  $modData = $wsMod.Range($wsMod.Cells(2,1), $wsMod.Cells(1802,8)).Value2

  $routines = New-Object System.Collections.ArrayList
  $moduleSet = @{}
  for ($r = 1; $r -le $modData.GetLength(0); $r++) {
    $name = $modData[$r,3]
    if ($null -eq $name -or ([string]$name).Trim() -eq '') { continue }
    if (Is-Noise $modData[$r,3] $modData[$r,5] $modData[$r,6] $modData[$r,7]) { continue }

    $module = ([string]$modData[$r,1]).Trim()
    if ($module -eq '') { continue }
    $moduleSet[$module] = $true

    [void]$routines.Add([PSCustomObject]@{
      module       = $module
      name         = ([string]$name).Trim()
      scopeType    = Map-ScopeType   $modData[$r,2]
      stage        = Map-Stage       $modData[$r,5]
      location     = Map-Location    $modData[$r,6]
      requiresUser = Map-RequiresUser $modData[$r,7]
      hours        = Num             $modData[$r,8]
    })
  }

  # 3) Lista de módulos (distintos), ordenada por nome, com área funcional
  $modules = New-Object System.Collections.ArrayList
  foreach ($m in ($moduleSet.Keys | Sort-Object)) {
    $area = ''
    if ($areaByModule.ContainsKey($m)) { $area = $areaByModule[$m] }
    [void]$modules.Add([PSCustomObject]@{ name = $m; functionalArea = $area })
  }

  $out = [PSCustomObject]@{
    generatedFrom = (Split-Path $XlsmPath -Leaf)
    modules       = $modules
    routines      = $routines
  }

  $dir = Split-Path $OutPath -Parent
  if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir | Out-Null }
  $out | ConvertTo-Json -Depth 5 | Out-File -FilePath $OutPath -Encoding utf8

  Write-Output ("OK: {0} módulos, {1} rotinas -> {2}" -f $modules.Count, $routines.Count, $OutPath)
}
finally {
  if ($wb) { $wb.Close($false) }
  $excel.Quit()
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($excel) | Out-Null
}

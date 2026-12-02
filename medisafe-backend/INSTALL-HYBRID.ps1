param([string]$Target = 'E:\hack medi data\medisafe-backend')
$ErrorActionPreference = 'Stop'
$resolvedTarget = [System.IO.Path]::GetFullPath($Target)
foreach ($requiredFile in @('app.py','catalog.py','chemistry.py','small_text.py','requirements.txt')) {
    if (-not (Test-Path -LiteralPath (Join-Path $resolvedTarget $requiredFile))) {
        throw "Existing backend file missing: $requiredFile. Check -Target."
    }
}
$backup = Join-Path $resolvedTarget ('hybrid-backup-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))
New-Item -ItemType Directory -Path $backup -Force | Out-Null
foreach ($item in @('app.py','hybrid.py','hybrid_api.py','requirements-hybrid.txt','HYBRID-START-HERE.txt')) {
    $sourceFile = Join-Path $PSScriptRoot $item
    $targetFile = Join-Path $resolvedTarget $item
    if (Test-Path -LiteralPath $targetFile) { Copy-Item -LiteralPath $targetFile -Destination (Join-Path $backup $item) }
    Copy-Item -LiteralPath $sourceFile -Destination $targetFile
}
$referenceTarget = Join-Path $resolvedTarget 'data\myanmar-200-general-information.json'
if (-not (Test-Path -LiteralPath $referenceTarget)) {
    New-Item -ItemType Directory -Path (Split-Path -Parent $referenceTarget) -Force | Out-Null
    Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'data\myanmar-200-general-information.json') -Destination $referenceTarget
}
New-Item -ItemType Directory -Path (Join-Path $resolvedTarget 'models') -Force | Out-Null
Write-Output "Installed hybrid code. Backup: $backup"
Write-Output 'Next: install requirements-hybrid.txt with your backend venv, place the two-class checkpoint in models, and restart the server.'

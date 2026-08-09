param(
    [string]$NodeExecutable = "node"
)

$ErrorActionPreference = "Stop"
& (Join-Path $PSScriptRoot "export-workbook.ps1")
& $NodeExecutable (Join-Path $PSScriptRoot "build-content.mjs")
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
& $NodeExecutable --test (Join-Path $PSScriptRoot "build-content.test.mjs")
exit $LASTEXITCODE

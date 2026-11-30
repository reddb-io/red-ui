#Requires -Version 7.0
[CmdletBinding()]
param(
    [switch] $Verify,
    [string] $ServerTargetDirectory,
    [string] $DesktopBuildDirectory
)

$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
$pilot = Split-Path -Parent $PSScriptRoot
$repository = Split-Path -Parent (Split-Path -Parent $pilot)
$cache = Join-Path $pilot '.pilot-cache'
$redSource = Join-Path $cache 'reddb'
$desktopTarget = Join-Path $pilot 'target'
$artifact = Join-Path $pilot 'dist'
if (!$ServerTargetDirectory) { $ServerTargetDirectory = Join-Path $cache 'reddb-target' }
$ServerTargetDirectory = [IO.Path]::GetFullPath($ServerTargetDirectory)

node (Join-Path $PSScriptRoot 'prepare-reddb.mjs')
$env:PROTOC = & (Join-Path $PSScriptRoot 'get-build-tool.ps1') -Tool protoc
cargo build --locked --jobs 2 --manifest-path (Join-Path $redSource 'Cargo.toml') --target-dir $ServerTargetDirectory --bin red

if ($DesktopBuildDirectory) {
    $env:CARGO_BUILD_BUILD_DIR = [IO.Path]::GetFullPath($DesktopBuildDirectory).Replace('\', '/')
}
cargo build --locked --jobs 2 --manifest-path (Join-Path $pilot 'Cargo.toml') --target-dir $desktopTarget `
    --features 'visual-check,local-socket'

$desktop = Join-Path $desktopTarget 'debug/reddb-gpui-sql.exe'
$installer = Join-Path $artifact 'red-ui-gpui-pilot-windows-x64-setup.exe'
$compiler = & (Join-Path $PSScriptRoot 'get-build-tool.ps1') -Tool nsis
New-Item -ItemType Directory -Path $artifact -Force | Out-Null
& $compiler "/DDesktopExe=$desktop" "/DInstallerExe=$installer" (Join-Path $pilot 'installer/pilot.nsi')

if ($Verify) {
    Push-Location $repository
    try {
        $packageManager = (Get-Content -Raw -LiteralPath 'package.json' | ConvertFrom-Json).packageManager
        if ((Get-Command pnpm -ErrorAction SilentlyContinue) -and "pnpm@$(pnpm --version)" -eq $packageManager) {
            pnpm --filter @reddb-io/ui build
        } else {
            npm exec --yes "--package=$packageManager" -- pnpm --filter @reddb-io/ui build
        }
    } finally {
        Pop-Location
    }
    $env:REDBB_PROTOTYPE_SERVER = Join-Path $ServerTargetDirectory 'debug/red.exe'
    $env:REDBB_PROTOTYPE_DESKTOP = $desktop
    $env:REDBB_GPUI_INSTALLER = $installer
    if (!$env:REDBB_PROTOTYPE_PLAYWRIGHT) {
        $webTest = Join-Path $cache 'web-test'
        npm install --prefix $webTest --no-save --no-package-lock --ignore-scripts playwright@1.62.1
        $env:REDBB_PROTOTYPE_PLAYWRIGHT = Join-Path $webTest 'node_modules/playwright'
    }
    node (Join-Path $pilot 'prototype.mjs') --verify
    $report = Get-Content -Raw -LiteralPath (Join-Path $pilot 'evidence/local-server/comparison.json') | ConvertFrom-Json
    if ($report.desktopSha256 -ne (Get-FileHash -LiteralPath $desktop).Hash -or
        $report.distribution.installerSha256 -ne (Get-FileHash -LiteralPath $installer).Hash) {
        throw 'O relatório da comparação não corresponde ao instalador e ao binário atuais.'
    }
    Copy-Item -LiteralPath (Join-Path $pilot 'evidence/local-server/comparison.json') -Destination $artifact
}
$setupHash = (Get-FileHash -LiteralPath $installer).Hash.ToLowerInvariant()
"$setupHash  $([IO.Path]::GetFileName($installer))" | Set-Content -LiteralPath (Join-Path $artifact 'SHA256SUMS.txt') -Encoding ascii

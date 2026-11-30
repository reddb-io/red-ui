$ErrorActionPreference = 'Stop'
$cache = Join-Path (Split-Path -Parent $PSScriptRoot) '.pilot-cache'
$compiler = Join-Path $cache 'nsis-3.13/makensis.exe'
if (!(Test-Path -LiteralPath $compiler -PathType Leaf)) {
    New-Item -ItemType Directory -Path $cache -Force | Out-Null
    $archive = Join-Path $cache 'nsis-3.13.zip'
    $url = 'https://github.com/tauri-apps/binary-releases/releases/download/nsis-3.13/nsis-3.13.zip'
    $sha256 = 'ba63dffc4410ee89193e1cb5a41989991bd77c61068da17e3156d136b7b0b3d8'
    if (!(Test-Path -LiteralPath $archive -PathType Leaf)) {
        $staging = "$archive.partial"
        try {
            Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $staging
            if ((Get-FileHash -LiteralPath $staging).Hash -ne $sha256) {
                throw 'SHA-256 inválido para o download do NSIS.'
            }
            Move-Item -LiteralPath $staging -Destination $archive
        } finally {
            if (Test-Path -LiteralPath $staging) { Remove-Item -LiteralPath $staging }
        }
    }
    if ((Get-FileHash -LiteralPath $archive).Hash -ne $sha256) {
        throw "SHA-256 inválido para $archive"
    }
    Expand-Archive -LiteralPath $archive -DestinationPath $cache -Force
}
$compiler

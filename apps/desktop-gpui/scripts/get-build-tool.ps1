param(
    [Parameter(Mandatory)]
    [ValidateSet('nsis', 'protoc')]
    [string] $Tool
)

$ErrorActionPreference = 'Stop'
$cache = Join-Path (Split-Path -Parent $PSScriptRoot) '.pilot-cache'
$package = switch ($Tool) {
    'nsis' { @{
        Name = 'nsis-3.13.zip'
        BaseUrl = 'https://github.com/tauri-apps/binary-releases/releases/download/nsis-3.13'
        Sha256 = 'ba63dffc4410ee89193e1cb5a41989991bd77c61068da17e3156d136b7b0b3d8'
        Destination = $cache
        Executable = 'nsis-3.13/makensis.exe'
    } }
    'protoc' { @{
        Name = 'protoc-36.2-win64.zip'
        BaseUrl = 'https://github.com/protocolbuffers/protobuf/releases/download/v36.2'
        Sha256 = 'f0c128dc0d8492eceece83bb459a4c0e316764b929ffbf1aa416357fd644edd3'
        Destination = Join-Path $cache 'protoc-36.2'
        Executable = 'bin/protoc.exe'
    } }
}
$compiler = Join-Path $package.Destination $package.Executable
if (!(Test-Path -LiteralPath $compiler -PathType Leaf)) {
    New-Item -ItemType Directory -Path $cache -Force | Out-Null
    $archive = Join-Path $cache $package.Name
    if (!(Test-Path -LiteralPath $archive -PathType Leaf)) {
        $staging = "$archive.partial"
        try {
            # GitHub-hosted runners sometimes refuse release-asset connections.
            # Retry with backoff; the SHA-256 check below still guards the bytes.
            for ($attempt = 1; ; $attempt++) {
                try {
                    Invoke-WebRequest -UseBasicParsing -Uri "$($package.BaseUrl)/$($package.Name)" -OutFile $staging
                    break
                } catch {
                    if ($attempt -ge 5) { throw }
                    Write-Warning "Download de $Tool falhou (tentativa $attempt de 5): $($_.Exception.Message)"
                    Start-Sleep -Seconds (5 * $attempt)
                }
            }
            if ((Get-FileHash -LiteralPath $staging).Hash -ne $package.Sha256) {
                throw "SHA-256 inválido para o download de $Tool."
            }
            Move-Item -LiteralPath $staging -Destination $archive
        } finally {
            if (Test-Path -LiteralPath $staging) { Remove-Item -LiteralPath $staging }
        }
    }
    if ((Get-FileHash -LiteralPath $archive).Hash -ne $package.Sha256) {
        throw "SHA-256 inválido para $archive"
    }
    Expand-Archive -LiteralPath $archive -DestinationPath $package.Destination -Force
}
$compiler

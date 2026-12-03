#!/usr/bin/env bash
# Preflight check: verify that the pinned reddb release has all required
# sidecar assets before the Tauri build matrix starts.
#
# Run this as a required job that gates the build matrix. A missing asset
# surfaces immediately (before any Rust compilation) rather than after each
# platform runner has been provisioned and has spent its warmup time.
#
# Usage:
#   scripts/preflight-release-assets.sh
#   REDDB_VERSION=v1.10.0 scripts/preflight-release-assets.sh
#
# Environment:
#   REDDB_VERSION  Override the platform-specific pins in fetch-sidecar.sh.
#   GITHUB_TOKEN   Strongly recommended — unauthenticated GitHub API is capped
#                  at 60 requests/hour (easily exhausted in active CI).
set -euo pipefail

REDDB_REPO="reddb-io/reddb"

# Assets required for the full release matrix — one per entry in release.yml's
# tauri matrix (the macOS universal build needs both Darwin slices to lipo).
# Names follow reddb's release convention; confirm against a real release
# rather than guessing:
#   gh release view v1.28.0 -R reddb-io/reddb --json assets --jq '.assets[].name'
REQUIRED_ASSETS=()
MACOS_ASSETS=()
[[ "${ENABLE_LINUX_X64:-true}" != false ]] && REQUIRED_ASSETS+=(red-linux-x86_64-static)
[[ "${ENABLE_LINUX_ARM64:-true}" != false ]] && REQUIRED_ASSETS+=(red-linux-aarch64-static)
[[ "${ENABLE_MACOS_ARM64:-true}" != false ]] && MACOS_ASSETS+=(red-macos-aarch64)
[[ "${ENABLE_MACOS_X64:-true}" != false ]] && MACOS_ASSETS+=(red-macos-x86_64)
[[ "${ENABLE_WINDOWS_X64:-true}" != false ]] && REQUIRED_ASSETS+=(red-windows-x86_64.exe)


# ── query the GitHub release ─────────────────────────────────────────────────
GH_AUTH=()
if [ -n "${GITHUB_TOKEN:-}" ]; then
  GH_AUTH=(-H "Authorization: Bearer $GITHUB_TOKEN")
fi

check_assets() {
  local REDDB_VERSION="$1"
  shift
  if [ "$#" -eq 0 ]; then return 0; fi

  echo "▸ preflight: checking $REDDB_REPO release $REDDB_VERSION …"
  API_URL="https://api.github.com/repos/$REDDB_REPO/releases/tags/$REDDB_VERSION"

  HTTP_STATUS="$(curl -o /dev/null -sw '%{http_code}' "${GH_AUTH[@]}" "$API_URL")"
  if [ "$HTTP_STATUS" = "404" ]; then
    echo "✗ release $REDDB_VERSION not found in $REDDB_REPO" >&2
    echo "  Check: https://github.com/$REDDB_REPO/releases" >&2
    exit 1
  fi
  if [ "$HTTP_STATUS" != "200" ]; then
    echo "✗ GitHub API returned HTTP $HTTP_STATUS for $API_URL" >&2
    exit 1
  fi

  RELEASE_JSON="$(curl -fsSL "${GH_AUTH[@]}" "$API_URL")"

  # Extract asset names. Works with both `jq` and a grep fallback.
  if command -v jq >/dev/null 2>&1; then
    AVAILABLE_ASSETS="$(echo "$RELEASE_JSON" | jq -r '.assets[].name')"
  else
    # Fallback: parse the JSON asset name fields without jq.
    # GitHub asset JSON lines look like:  "name": "red-linux-amd64-musl",
    AVAILABLE_ASSETS="$(echo "$RELEASE_JSON" \
      | grep -o '"name": "[^"]*"' \
      | sed 's/"name": "//;s/"$//' \
      | grep -v '^red-ui')"
  fi

  # ── check for missing assets ─────────────────────────────────────────────────
  MISSING=()
  for asset in "$@"; do
    if ! echo "$AVAILABLE_ASSETS" | grep -qxF "$asset"; then
      MISSING+=("$asset")
    fi
  done

  if [ "${#MISSING[@]}" -gt 0 ]; then
    echo "✗ release $REDDB_VERSION is missing required sidecar assets:" >&2
    for m in "${MISSING[@]}"; do
      echo "  ✗ $m" >&2
    done
    echo "" >&2
    echo "  Available assets in $REDDB_VERSION:" >&2
    echo "$AVAILABLE_ASSETS" | sed 's/^/    /' >&2
    echo "" >&2
    echo "  To fix: wait for the release to publish all assets, or update" >&2
    echo "  REDDB_VERSION in scripts/fetch-sidecar.sh to a complete release." >&2
    exit 1
  fi

  echo "✓ all required assets present in $REDDB_VERSION:"
  for asset in "$@"; do
    echo "  ✓ $asset"
  done
}

# Keep these pins in sync with scripts/fetch-sidecar.sh.
check_assets "${REDDB_VERSION:-v1.46.3}" "${REQUIRED_ASSETS[@]}"
check_assets "${REDDB_VERSION:-v1.28.0}" "${MACOS_ASSETS[@]}"

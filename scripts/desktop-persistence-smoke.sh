#!/usr/bin/env bash
# Run only the optional native smoke binary, with disposable OS keychain/data.
set -euo pipefail
binary="${1:?Pass the workspace-persistence-smoke binary path}"
binary="$(realpath "$binary")"
smoke_root="$(mktemp -d)"
cleanup() {
  # The document portal releases its FUSE mount asynchronously when D-Bus exits.
  # Keep cleanup on the fixture filesystem while the portal finishes shutting down.
  for _ in {1..50}; do
    if mountpoint -q "$smoke_root/runtime/doc"; then
      if command -v fusermount3 >/dev/null; then
        fusermount3 -uz "$smoke_root/runtime/doc" || true
      fi
    elif rm -rf --one-file-system -- "$smoke_root"; then
      return 0
    fi
    sleep 0.1
  done
  echo "The desktop fixture is still in use at $smoke_root" >&2
  return 1
}
trap cleanup EXIT
export XDG_DATA_HOME="$smoke_root/data" XDG_RUNTIME_DIR="$smoke_root/runtime"
export XDG_CACHE_HOME="$smoke_root/cache" XDG_CONFIG_HOME="$smoke_root/config"
mkdir -p "$XDG_DATA_HOME" "$XDG_RUNTIME_DIR" "$XDG_CACHE_HOME" "$XDG_CONFIG_HOME"
chmod 700 "$XDG_RUNTIME_DIR"
export GDK_BACKEND=x11 LIBGL_ALWAYS_SOFTWARE=1 WEBKIT_DISABLE_DMABUF_RENDERER=1
timeout 90s dbus-run-session -- xvfb-run -a bash -c '
  printf "disposable-smoke-keyring\n" | gnome-keyring-daemon --unlock --components=secrets --control-directory "$XDG_RUNTIME_DIR/keyring"
  exec "$1"
' -- "$binary"

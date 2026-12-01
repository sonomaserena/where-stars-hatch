#!/bin/bash
# Where Stars Hatch · Claude Code cloud environment setup script (owner-approved 2026-12-01).
# Installs the official Blender 4.3.2 Linux x64 build, pinned by SHA-256, to /opt/blender-4.3.2
# and links /usr/local/bin/blender. Idempotent. Never fails the session: on any problem it
# prints a warning and exits 0, leaving Blender absent rather than blocking startup.
# Every step is checked explicitly (set -e is not reliable inside a guarded function).
# Canonical copy: the environment's setup script. This file mirrors it for review.
BV=4.3.2
SHA=4da1c956673c0485e63054e563ee69198cc8f80d8157dd7592dffc8a6a5592e6
URL=https://download.blender.org/release/Blender4.3/blender-$BV-linux-x64.tar.xz
DEST=/opt/blender-$BV

warn() { echo "wsh-setup: WARNING $*; continuing without Blender $BV"; }

if [ -x "$DEST/blender" ] && "$DEST/blender" --version 2>/dev/null | head -1 | grep -qx "Blender $BV"; then
  ln -sfn "$DEST/blender" /usr/local/bin/blender
  echo "wsh-setup: Blender $BV already installed"; exit 0
fi

TMP=$(mktemp -d) || { warn "mktemp failed"; exit 0; }
trap 'rm -rf "$TMP"' EXIT
curl -fsSL --retry 4 --retry-delay 5 -o "$TMP/blender.tar.xz" "$URL" || { warn "download failed"; exit 0; }
echo "$SHA  $TMP/blender.tar.xz" | sha256sum -c --quiet - || { warn "checksum mismatch"; exit 0; }
tar -xJf "$TMP/blender.tar.xz" -C "$TMP" || { warn "extract failed"; exit 0; }
rm -rf "$DEST" && mv "$TMP/blender-$BV-linux-x64" "$DEST" || { warn "install move failed"; exit 0; }
ln -sfn "$DEST/blender" /usr/local/bin/blender || { warn "symlink failed"; exit 0; }
echo "wsh-setup: installed $("$DEST/blender" --version 2>/dev/null | head -1)"
exit 0

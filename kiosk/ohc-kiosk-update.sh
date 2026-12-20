#!/bin/bash
# Install the newest kiosk build of OpenHamClock from this fork's releases.
#
# Keeps .env and data/ untouched, keeps the previous binary as
# openhamclock.prev, and rolls back if the new one doesn't answer on its
# port within 60 s. Run as root (from ohc-kiosk-update.service) or by hand:
#   sudo /usr/local/sbin/ohc-kiosk-update.sh [--force]
#
# Security: the install folder is writable by the service user, so this
# script never writes through paths in it that the user could have planted
# as symlinks. It stages files in a root-owned folder on the same filesystem
# and renames them into place, keeps its own state outside the folder,
# extracts only the executable from the archive, and only downloads from
# GitHub over HTTPS.
set -euo pipefail
umask 022

REPO="${OHC_REPO:-c-biancone/openhamclock}"
DIR="${OHC_DIR:-/home/radxa/openhamclock}"
SERVICE="${OHC_SERVICE:-openhamclock.service}"
ASSET_RE="${OHC_ASSET_RE:-linux-arm64\.tar\.gz$}"
STATE_DIR=/var/lib/ohc-kiosk-update
STAMP="$STATE_DIR/release"
FORCE="${1:-}"

log() { echo "[ohc-kiosk-update] $*"; }

[ "$(id -u)" -eq 0 ] || { log "run as root"; exit 1; }
[ -d "$DIR" ] && [ ! -L "$DIR" ] || { log "$DIR is missing or a symlink"; exit 1; }

install -d -m 700 -o root -g root "$STATE_DIR"
# Older versions kept the stamp in the install folder.
if [ ! -f "$STAMP" ] && [ -f "$DIR/.kiosk-release" ] && [ ! -L "$DIR/.kiosk-release" ]; then
  head -c 200 "$DIR/.kiosk-release" > "$STAMP"
fi

fetch() { curl -fsSL --proto '=https' --tlsv1.2 --retry 3 "$@"; }

rel_json=$(fetch -H 'Accept: application/vnd.github+json' "https://api.github.com/repos/$REPO/releases/latest")
tag=$(jq -r .tag_name <<<"$rel_json")
[[ "$tag" =~ ^[A-Za-z0-9._-]+$ ]] || { log "unexpected release tag: $tag"; exit 1; }

if [ "$FORCE" != "--force" ] && [ -f "$STAMP" ] && [ "$(cat "$STAMP")" = "$tag" ]; then
  log "already on $tag"
  exit 0
fi

url=$(jq -r --arg re "$ASSET_RE" '.assets[] | select(.name | test($re)) | .browser_download_url' <<<"$rel_json" | head -1)
sums=$(jq -r '.assets[] | select(.name == "SHA256SUMS.txt") | .browser_download_url' <<<"$rel_json" | head -1)
prefix="https://github.com/$REPO/releases/download/"
[[ "$url" == "$prefix"* ]] || { log "release $tag has no usable asset matching $ASSET_RE"; exit 1; }
[[ "$sums" == "$prefix"* ]] || { log "release $tag has no SHA256SUMS.txt"; exit 1; }

tmp=$(mktemp -d "$STATE_DIR/stage.XXXXXX")
trap 'rm -rf "$tmp"' EXIT
name=$(basename "$url")
[[ "$name" =~ ^[A-Za-z0-9._-]+$ ]] || { log "unexpected asset name: $name"; exit 1; }
log "downloading $tag ($name)"
fetch -o "$tmp/$name" "$url"
fetch -o "$tmp/SHA256SUMS.txt" "$sums"
(cd "$tmp" && grep -E "^[0-9a-f]{64}  $name\$" SHA256SUMS.txt | sha256sum -c -) || { log "checksum mismatch"; exit 1; }

mkdir "$tmp/x"
tar -xzf "$tmp/$name" -C "$tmp/x" --no-same-owner --no-same-permissions openhamclock
new="$tmp/x/openhamclock"
[ -f "$new" ] && [ ! -L "$new" ] || { log "no openhamclock executable in $name"; exit 1; }

owner=$(stat -c %U:%G "$DIR")
chown "$owner" "$new"
chmod 755 "$new"

port=$(grep -oP '^PORT=\K[0-9]+' "$DIR/.env" 2>/dev/null || echo 3001)
healthy() {
  for _ in $(seq 1 30); do
    curl -fs -o /dev/null "http://127.0.0.1:$port/" && return 0
    sleep 2
  done
  return 1
}

log "installing $tag"
systemctl stop "$SERVICE"
# rename(2) replaces whatever is at the destination name (file or symlink)
# without following it. Staging is on the root filesystem; fall back to a
# copy only if the install folder is on another filesystem.
rm -f "$DIR/openhamclock.prev"
[ -e "$DIR/openhamclock" ] && mv -fT "$DIR/openhamclock" "$DIR/openhamclock.prev"
mv -fT "$new" "$DIR/openhamclock"
systemctl start "$SERVICE"

if healthy; then
  echo "$tag" > "$STAMP"
  log "running $tag"
  # Reload the kiosk page so it picks up the new frontend.
  if systemctl is-active --quiet getty@tty1; then systemctl restart getty@tty1; fi
else
  log "$tag did not come up on port $port; rolling back"
  systemctl stop "$SERVICE"
  [ -f "$DIR/openhamclock.prev" ] && mv -fT "$DIR/openhamclock.prev" "$DIR/openhamclock"
  systemctl start "$SERVICE"
  exit 1
fi

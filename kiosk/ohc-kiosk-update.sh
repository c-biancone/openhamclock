#!/bin/bash
# Install the newest kiosk build of OpenHamClock from this fork's releases.
#
# Keeps .env and data/ untouched, keeps the previous binary as
# openhamclock.prev, and rolls back if the new one doesn't answer on its
# port within 60 s. Run as root (from ohc-kiosk-update.service) or by hand:
#   sudo /usr/local/sbin/ohc-kiosk-update.sh [--force]
set -euo pipefail

REPO="${OHC_REPO:-c-biancone/openhamclock}"
DIR="${OHC_DIR:-/home/radxa/openhamclock}"
SERVICE="${OHC_SERVICE:-openhamclock.service}"
ASSET_RE="${OHC_ASSET_RE:-linux-arm64\.tar\.gz$}"
STAMP="$DIR/.kiosk-release"
FORCE="${1:-}"

log() { echo "[ohc-kiosk-update] $*"; }

api() { curl -fsSL --retry 3 -H 'Accept: application/vnd.github+json' "https://api.github.com/repos/$REPO/$1"; }

rel_json=$(api releases/latest)
tag=$(jq -r .tag_name <<<"$rel_json")
[ -n "$tag" ] && [ "$tag" != null ] || { log "no release found"; exit 1; }

if [ "$FORCE" != "--force" ] && [ -f "$STAMP" ] && [ "$(cat "$STAMP")" = "$tag" ]; then
  log "already on $tag"
  exit 0
fi

url=$(jq -r --arg re "$ASSET_RE" '.assets[] | select(.name | test($re)) | .browser_download_url' <<<"$rel_json" | head -1)
sums=$(jq -r '.assets[] | select(.name == "SHA256SUMS.txt") | .browser_download_url' <<<"$rel_json" | head -1)
[ -n "$url" ] || { log "release $tag has no asset matching $ASSET_RE"; exit 1; }

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
name=$(basename "$url")
log "downloading $tag ($name)"
curl -fsSL --retry 3 -o "$tmp/$name" "$url"
if [ -n "$sums" ]; then
  curl -fsSL --retry 3 -o "$tmp/SHA256SUMS.txt" "$sums"
  (cd "$tmp" && grep " $name\$" SHA256SUMS.txt | sha256sum -c -) || { log "checksum mismatch"; exit 1; }
fi

mkdir "$tmp/x"
tar -xzf "$tmp/$name" -C "$tmp/x"
new=$(find "$tmp/x" -type f -name openhamclock -perm -u+x | head -1)
[ -n "$new" ] || { log "no openhamclock executable in $name"; exit 1; }

owner=$(stat -c %U:%G "$DIR")
install -m 755 -o "${owner%:*}" -g "${owner#*:}" "$new" "$DIR/openhamclock.new"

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
[ -f "$DIR/openhamclock" ] && mv -f "$DIR/openhamclock" "$DIR/openhamclock.prev"
mv -f "$DIR/openhamclock.new" "$DIR/openhamclock"
systemctl start "$SERVICE"

if healthy; then
  echo "$tag" > "$STAMP"
  chown "$owner" "$STAMP"
  log "running $tag"
  # Reload the kiosk page so it picks up the new frontend.
  if systemctl is-active --quiet getty@tty1; then systemctl restart getty@tty1; fi
else
  log "$tag did not come up on port $port; rolling back"
  systemctl stop "$SERVICE"
  [ -f "$DIR/openhamclock.prev" ] && mv -f "$DIR/openhamclock.prev" "$DIR/openhamclock"
  systemctl start "$SERVICE"
  exit 1
fi

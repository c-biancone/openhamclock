# Kiosk fork

This fork is upstream OpenHamClock plus a small patch that stops the dashboard
redrawing every panel on every clock tick, for low-power always-on displays.

- `src/utils/memoPanel.js`: a `React.memo` wrapper that ignores callback
  identity (with proxies that always call the newest callback) and compares
  hook-result objects one level deep.
- `src/components/panels.js`: re-exports `./index.js` with the panels wrapped.
  The layouts import from here.
- `.github/workflows/kiosk-build.yml`: every 6 hours, replays the `kiosk`
  branch's patch commits onto the newest upstream release, tests, builds the
  linux-arm64 executable and publishes it as release `<tag>-kiosk-<commit>` (on each push to `kiosk` too). If the
  patches stop applying, the run fails and nothing is published.
- `kiosk/ohc-kiosk-update.sh` + `.service` + `.timer`: board-side updater.
  Installs the newest `-kiosk` release, keeps `.env` and `data/`, keeps the
  previous binary as `openhamclock.prev` and rolls back if the new one doesn't
  start. Needs `curl` and `jq`.

Board install:

    sudo apt install -y jq
    sudo install -m 755 kiosk/ohc-kiosk-update.sh /usr/local/sbin/
    sudo install -m 644 kiosk/ohc-kiosk-update.{service,timer} /etc/systemd/system/
    sudo systemctl daemon-reload && sudo systemctl enable --now ohc-kiosk-update.timer

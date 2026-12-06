#!/usr/bin/env bash
# Runs Shelf at http://localhost:3001, also reachable from phones on the same network.
set -euo pipefail

cd "$(dirname "$0")"
export NEXT_TELEMETRY_DISABLED=1
PORT=3001

if ! command -v npm >/dev/null; then
  echo "Node.js is missing. Install it from https://nodejs.org and run this again." >&2
  exit 1
fi

if [ ! -d node_modules ]; then
  echo "Installing dependencies (one time)…"
  npm install --no-audit --no-fund
fi

if [ ! -f .env.local ]; then
  cp .env.example .env.local
  echo "Created .env.local. Add LLM_API_KEY there for full answers; until then Shelf answers by fact-sheet lookup."
fi

if [ ! -f .next/BUILD_ID ] || [ -n "$(find app lib package.json -newer .next/BUILD_ID -print -quit)" ]; then
  echo "Building Shelf…"
  npx next build
fi

if lsof -ti "tcp:$PORT" >/dev/null 2>&1; then
  echo "Port $PORT is already in use. Stop the other server or close the old Shelf window first." >&2
  exit 1
fi

npx next start -H 0.0.0.0 -p "$PORT" >/tmp/shelf.log 2>&1 &
SERVER=$!
trap 'kill $SERVER 2>/dev/null || true' EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

for _ in $(seq 1 30); do
  if curl -fsS "http://127.0.0.1:$PORT/api/session" >/dev/null 2>&1; then
    echo "Shelf is running at http://localhost:$PORT (press Ctrl+C to stop, log in /tmp/shelf.log)"
    LAN_IP="$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || hostname -I 2>/dev/null | awk '{print $1}' || true)"
    [ -n "$LAN_IP" ] && echo "On a phone or laptop on the same Wi-Fi, open http://$LAN_IP:$PORT"
    (open "http://localhost:$PORT" || xdg-open "http://localhost:$PORT") >/dev/null 2>&1 || true
    wait "$SERVER"
    exit 0
  fi
  sleep 1
done
echo "Shelf did not start within 30 seconds. See /tmp/shelf.log." >&2
exit 1

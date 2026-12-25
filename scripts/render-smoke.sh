#!/usr/bin/env bash
# Disposable Linux CI browser. The exporter exits after one successful request.
set -euo pipefail
temp=$(mktemp -d)
tool=tools/excalidraw-repo-architecture
input=examples/excalidraw-repo-architecture/ramulus.json
node "$tool/atlas.mjs" render "$input" --social --out "$temp/atlas" >"$temp/render.log" &
renderer=$!
cleanup() {
  if [[ -n "${browser:-}" ]]; then kill "$browser" 2>/dev/null || true; fi
  if [[ -n "${renderer:-}" ]]; then kill "$renderer" 2>/dev/null || true; fi
  rm -rf "$temp"
}
trap cleanup EXIT
for _ in {1..120}; do
  if grep -q '^Open in a local browser:' "$temp/render.log"; then break; fi
  kill -0 "$renderer"
  sleep 0.25
done
url=$(awk '/^Open in a local browser:/ {print $NF; exit}' "$temp/render.log")
[[ "$url" == http://127.0.0.1:* ]]
google-chrome --headless --no-first-run --disable-background-networking \
  --user-data-dir="$temp/profile" "$url" >"$temp/browser.log" 2>&1 &
browser=$!
wait "$renderer"
renderer=
kill "$browser" 2>/dev/null || true
wait "$browser" || true
browser=
cd "$temp/atlas"
test -s atlas.pdf
test -s atlas.excalidraw
unzip -tq atlas.zip
unzip -tq social.zip
node -e 'const r=require("./report.json"); if(r.length!==9 || r.some(p=>p.elements<1)) process.exit(1)'

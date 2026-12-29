#!/usr/bin/env bash
# Offline EV-R11 rehearsal. Requires `npm ci --prefix tests/ev09/pg --ignore-scripts`.
set -euo pipefail
cd "$(dirname "$0")/../.."
node_modules/.bin/tsc --strict --skipLibCheck --target es2022 --module commonjs --esModuleInterop \
  --outDir build tests/ev-r11/rehearsal.ts tests/ev-r11/preview-rehearsal.ts
umask 077
tmp=$(mktemp -d)
embedded="$PWD/tests/ev09/pg/node_modules/@embedded-postgres/linux-x64"
node -e '
const fs = require("node:fs"), path = require("node:path"), root = process.argv[1]
for (const { source, target } of JSON.parse(fs.readFileSync(path.join(root, "native/pg-symlinks.json"), "utf8"))) {
  const link = path.join(root, target)
  if (!fs.existsSync(link)) fs.symlinkSync(path.basename(source), link)
}' "$embedded"
pgbin="${PGBIN:-$embedded/native/bin}"
export LD_LIBRARY_PATH="$pgbin/../lib"
port=56441
openssl rand -hex 24 > "$tmp/pass"
"$pgbin/initdb" --auth-local=reject --auth-host=scram-sha-256 --pwfile="$tmp/pass" --no-locale -U ev11 -E UTF8 -D "$tmp/db" >/dev/null
trap '"$pgbin/pg_ctl" -D "$tmp/db" -m fast stop >/dev/null; rm -rf "$tmp"' EXIT
"$pgbin/pg_ctl" -D "$tmp/db" -o "-h 127.0.0.1 -k '' -p $port -c timezone=UTC" -l "$tmp/log" start >/dev/null
node build/tests/ev-r11/rehearsal.js "$tmp" "$port"
node build/tests/ev-r11/preview-rehearsal.js "$tmp" "$port"

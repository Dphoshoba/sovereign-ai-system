#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
umask 077
tmp=$(mktemp -d)
pgbin="${PGBIN:-$(pwd)/node_modules/@embedded-postgres/linux-x64/native/bin}"
export LD_LIBRARY_PATH="$pgbin/../lib"
for f in "$pgbin"/../lib/libicu*.so.60.2; do
  if [[ -f $f && ! -e ${f%.2} ]]; then ln -s "$f" "${f%.2}"; fi
done
openssl rand -hex 24 > "$tmp/pass"
openssl req -x509 -newkey rsa:2048 -nodes -days 1 -keyout "$tmp/key" -out "$tmp/cert" -subj '/CN=localhost' -addext 'subjectAltName=IP:127.0.0.1' 2>/dev/null
"$pgbin/initdb" --auth-local=reject --auth-host=scram-sha-256 --pwfile="$tmp/pass" --no-locale -U ev09 -E UTF8 -D "$tmp/db" >/dev/null
trap '"$pgbin/pg_ctl" -D "$tmp/db" -m fast stop >/dev/null && rm -rf "$tmp"' EXIT
"$pgbin/pg_ctl" -D "$tmp/db" -o "-h 127.0.0.1 -k '' -p 56439 -c timezone=UTC" -l "$tmp/log" start
"$pgbin/postgres" --version
NODE_EXTRA_CA_CERTS="$tmp/cert" node rehearsal.cjs "$tmp"

#!/usr/bin/env bash
# Checks the database rules in supabase/*.sql on a throw-away local Postgres (needs Postgres 14 or newer
# installed; nothing is sent to the real Supabase project). Usage: tests/database/run.sh
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; sql="$here/../../supabase"
bin="$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -1)"; [ -n "$bin" ] || bin="$(dirname "$(command -v initdb || command -v pg_ctl)")"
tmp="$(mktemp -d)"; chmod 777 "$tmp"; port="${PGTEST_PORT:-54329}"
run() { if [ "$(id -u)" = 0 ]; then runuser -u postgres -- "$@"; else "$@"; fi; }
cleanup() { run "$bin/pg_ctl" -D "$tmp/data" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$tmp"; }
trap cleanup EXIT
run "$bin/initdb" -D "$tmp/data" -A trust -U postgres >/dev/null
run "$bin/pg_ctl" -D "$tmp/data" -o "-k $tmp -p $port -c listen_addresses=''" -l "$tmp/log" -w start >/dev/null
export PGOPTIONS="-c client_min_messages=warning"
psql_() { "$bin/psql" -X -q -h "$tmp" -p "$port" -U postgres -d postgres -v ON_ERROR_STOP=1 "$@"; }
psql_ -f "$here/supabase-shim.sql" >/dev/null
# DB-00: the setup scripts run cleanly, and running them a second time is safe
for f in schema.sql members-content.sql admin-dashboard.sql ask-theora.sql; do psql_ -f "$sql/$f" 2>&1 | grep -v '^NOTICE' || true; done
for f in schema.sql members-content.sql admin-dashboard.sql ask-theora.sql; do psql_ -f "$sql/$f" >/dev/null 2>&1 || { echo "DB-00 FAILED: $f cannot be run twice"; exit 1; }; done
echo "DB-00 ok: schema.sql, members-content.sql, admin-dashboard.sql and ask-theora.sql run cleanly, also a second time"
psql_ -f "$here/rls-tests.sql"

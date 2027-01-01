#!/bin/sh
# يشغّل قاعدة PostgreSQL مؤقتة محليًا ويطبّق عليها الفصل الجماعي: sh maint/tests/zcl_db.sh
set -e
D=/tmp/zcl-pg; BIN=$(ls -d /usr/lib/postgresql/*/bin | tail -1); HERE=$(cd "$(dirname "$0")" && pwd)
AS=""; [ "$(id -u)" = 0 ] && AS="su postgres -c"
run() { if [ -n "$AS" ]; then su postgres -c "$1"; else sh -c "$1"; fi; }
run "$BIN/pg_ctl -D $D/db stop -m fast" >/dev/null 2>&1 || true
rm -rf $D; mkdir -p $D; [ -n "$AS" ] && chown postgres $D
run "$BIN/initdb -D $D/db -U postgres -A trust" >/dev/null
run "$BIN/pg_ctl -D $D/db -l $D/log -o '-p 5499 -k $D -c listen_addresses=127.0.0.1' -w start" >/dev/null
for f in $HERE/zcl_local_base.sql $HERE/../sql/2027-01-01_zcl_class.sql; do psql -q -v ON_ERROR_STOP=1 -h 127.0.0.1 -p 5499 -U postgres -d postgres -f $f; done
echo ready

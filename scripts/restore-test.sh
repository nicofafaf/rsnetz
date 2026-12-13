#!/usr/bin/env bash
# Prüft das jüngste Datenbank-Backup: spielt es in eine Wegwerf-Datenbank,
# zählt Tabellen und Anfragen und räumt danach wieder auf.
# Aufruf: ./scripts/restore-test.sh
set -euo pipefail

cd "${APP_DIR:-/opt/rsnetz}"
DIR="${BACKUP_DIR:-/opt/rsnetz/backups}"
TESTDB="rsnetz_restore_test"

DUMP="$(ls -1t "$DIR"/db_*.sql.gz 2>/dev/null | head -1 || true)"
if [ -z "$DUMP" ]; then
  echo "Kein Dump in $DIR gefunden."
  exit 1
fi
echo "Prüfe $(basename "$DUMP")"

cleanup() {
  docker compose exec -T db psql -U rsnetz -d postgres -q -c "DROP DATABASE IF EXISTS $TESTDB;" >/dev/null 2>&1 || true
}
trap cleanup EXIT

cleanup
docker compose exec -T db psql -U rsnetz -d postgres -q -c "CREATE DATABASE $TESTDB;"

LOG="$(mktemp)"
if ! gunzip -c "$DUMP" | docker compose exec -T db psql -U rsnetz -d "$TESTDB" -q > "$LOG" 2>&1; then
  echo "Zurückspielen fehlgeschlagen. Details:"
  tail -5 "$LOG"
  exit 1
fi

TABLES="$(docker compose exec -T db psql -U rsnetz -d "$TESTDB" -tAc \
  "select count(*) from information_schema.tables where table_schema='public';" | tr -d '[:space:]')"
MSGS="$(docker compose exec -T db psql -U rsnetz -d "$TESTDB" -tAc \
  'select count(*) from "ContactMessage";' 2>/dev/null | tr -d '[:space:]' || true)"

printf 'Tabellen: %s, Anfragen: %s\n' "$TABLES" "${MSGS:-?}"

if [ "${TABLES:-0}" -lt 5 ]; then
  echo "Zu wenige Tabellen. Das Backup ist unbrauchbar."
  exit 1
fi

echo "Backup ist lesbar und wiederherstellbar."

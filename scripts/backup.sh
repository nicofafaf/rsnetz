#!/usr/bin/env bash
# Tägliches Backup: Postgres-Dump + Uploads. Aufruf über cron um 03:30:
#   30 3 * * * /opt/rsnetz/scripts/backup.sh
set -euo pipefail

cd "${APP_DIR:-/opt/rsnetz}"
STAMP="$(date +%Y-%m-%d_%H%M)"
DIR="${BACKUP_DIR:-/opt/rsnetz/backups}"
LOG="$DIR/backup.log"
mkdir -p "$DIR"

log() { printf '[%s] %s\n' "$(date '+%Y-%m-%d %H:%M:%S')" "$*" | tee -a "$LOG"; }
fail() { log "FEHLER: $*"; exit 1; }

log "Backup startet: $STAMP"

# Datenbank zuerst in eine temporäre Datei. Eine halbe Datei darf nicht wie ein Backup aussehen.
DB_TMP="$DIR/db_${STAMP}.sql.gz.tmp"
DB_FILE="$DIR/db_${STAMP}.sql.gz"
if ! docker compose exec -T db pg_dump -U rsnetz -d rsnetz --clean --if-exists 2>>"$LOG" | gzip > "$DB_TMP"; then
  rm -f "$DB_TMP"
  fail "Datenbank-Dump fehlgeschlagen."
fi
if [ ! -s "$DB_TMP" ] || [ "$(stat -c%s "$DB_TMP")" -lt 1000 ]; then
  rm -f "$DB_TMP"
  fail "Datenbank-Dump ist leer oder zu klein (unter 1 KB)."
fi
mv "$DB_TMP" "$DB_FILE"
log "Datenbank gesichert: $(basename "$DB_FILE") ($(du -h "$DB_FILE" | cut -f1))"

# Uploads aus dem Docker-Volume.
UP_FILE="$DIR/uploads_${STAMP}.tar.gz"
if ! docker run --rm \
  -v rsnetz_uploads:/data:ro \
  -v "$DIR":/backup \
  alpine:3.20 tar czf "/backup/$(basename "$UP_FILE")" -C /data . 2>>"$LOG"; then
  rm -f "$UP_FILE"
  fail "Uploads konnten nicht gesichert werden."
fi
log "Uploads gesichert: $(basename "$UP_FILE") ($(du -h "$UP_FILE" | cut -f1))"

# 14 Tage aufbewahren
find "$DIR" -type f -name '*.gz' -mtime +14 -delete
log "Backup fertig: $STAMP"

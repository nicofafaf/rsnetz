#!/usr/bin/env bash
# Tägliches Backup: Postgres-Dump + Uploads. Aufruf über cron um 03:30.
set -euo pipefail

cd /opt/rsnetz
STAMP="$(date +%Y-%m-%d_%H%M)"
DIR="/opt/rsnetz/backups"
mkdir -p "$DIR"

docker compose exec -T db pg_dump -U rsnetz -d rsnetz --clean --if-exists | gzip > "$DIR/db_${STAMP}.sql.gz"

docker run --rm \
  -v rsnetz_uploads:/data:ro \
  -v "$DIR":/backup \
  alpine:3.20 tar czf "/backup/uploads_${STAMP}.tar.gz" -C /data .

# 14 Tage aufbewahren
find "$DIR" -type f -name '*.gz' -mtime +14 -delete

echo "[$(date '+%Y-%m-%d %H:%M:%S')] Backup fertig: $STAMP"

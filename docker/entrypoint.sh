#!/bin/sh
set -e

UPLOAD_DIR="${UPLOAD_DIR:-/data/uploads}"

if [ -n "$DATABASE_URL" ]; then
  echo "Datenbank-Migrationen werden angewendet ..."
  ./node_modules/.bin/prisma migrate deploy --schema ./prisma/schema.prisma
fi

mkdir -p "$UPLOAD_DIR"
if [ "$(id -u)" = "0" ]; then
  chown -R nextjs:nextjs /data
  exec gosu nextjs node server.js
fi

exec node server.js

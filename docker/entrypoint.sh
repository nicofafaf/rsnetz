#!/bin/sh
set -e

UPLOAD_DIR="${UPLOAD_DIR:-/data/uploads}"

if [ -n "$DATABASE_URL" ]; then
  echo "Datenbank-Migrationen werden angewendet ..."
  node ./node_modules/prisma/build/index.js migrate deploy --schema ./prisma/schema.prisma
fi

mkdir -p "$UPLOAD_DIR"
if [ "$(id -u)" = "0" ]; then
  chown -R nextjs:nextjs /data
  exec gosu nextjs node server.js
fi

exec node server.js

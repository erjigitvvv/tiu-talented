#!/bin/sh
set -e

# Ensure persistent SQLite data directory exists
mkdir -p /app/data

# Sync Prisma schema to persistent DB volume (safe & idempotent)
if [ -n "$DATABASE_URL" ]; then
  echo "[TIU-Talented] Syncing Prisma database schema..."
  npx prisma db push --skip-generate || true
fi

echo "[TIU-Talented] Starting Next.js standalone server on port ${PORT:-3000}..."
exec node server.js

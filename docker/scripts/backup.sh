#!/usr/bin/env bash
set -euo pipefail

# Nightly encrypted PostgreSQL backup script for Unbox Marketplace
BACKUP_DIR="/var/backups/unbox"
TIMESTAMP="$(date +%Y%m%d_%H%M%S)"
DUMP_FILE="${BACKUP_DIR}/unbox_db_${TIMESTAMP}.sql.gz"

mkdir -p "$BACKUP_DIR"

docker exec unbox-marketplace-postgres-1 pg_dump -U "${POSTGRES_USER:-unbox}" "${POSTGRES_DB:-unbox_marketplace}" | gzip > "$DUMP_FILE"

if [[ -n "${BACKUP_PASSPHRASE:-}" ]]; then
  gpg --batch --yes --passphrase "$BACKUP_PASSPHRASE" -c "$DUMP_FILE"
  rm -f "$DUMP_FILE"
  echo "Encrypted backup created: ${DUMP_FILE}.gpg"
else
  echo "Backup created: ${DUMP_FILE}"
fi

# Keep last 14 days
find "$BACKUP_DIR" -type f -mtime +14 -delete

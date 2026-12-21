#!/usr/bin/env bash
set -euo pipefail

# Production Linux VPS Firewall hardening (UFW)
# DB (5432), Redis (6379), Meilisearch (7700), MinIO (9000) stay internal only.
SSH_PORT="${SSH_PORT:-22}"

ufw default deny incoming
ufw default allow outgoing
ufw allow "${SSH_PORT}/tcp" comment 'SSH key-only'
ufw allow 80/tcp comment 'HTTP'
ufw allow 443/tcp comment 'HTTPS'
ufw --force enable
ufw status verbose

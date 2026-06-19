#!/bin/bash
# Daily cron: check upcoming AI subscription renewals and send TG alert
# Add to crontab on your server:
#   0 23 * * * /path/to/nfa-dashboard/scripts/check_subs_cron.sh >> /var/log/subs_check.log 2>&1

set -e

ENV_FILE="$(cd "$(dirname "$0")/.." && pwd)/.env.local"
URL="http://127.0.0.1:3002/api/subs/check?days=3"

if [ ! -f "$ENV_FILE" ]; then
  echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] ERROR: $ENV_FILE not found" >&2
  exit 1
fi

API_SECRET=$(grep -E '^API_SECRET=' "$ENV_FILE" | cut -d= -f2- | tr -d '"' | tr -d "'")
if [ -z "$API_SECRET" ]; then
  echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] ERROR: API_SECRET not set" >&2
  exit 1
fi

response=$(curl -sS --max-time 30 -X POST "$URL" \
  -H "Authorization: Bearer $API_SECRET" \
  -H "Content-Type: application/json")

echo "[$(date -u +%Y-%m-%dT%H:%M:%SZ)] $response"

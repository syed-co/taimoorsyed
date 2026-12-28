#!/usr/bin/env bash
# Ping IndexNow with one or more full https://syedco.com/ URLs.
set -euo pipefail

KEY="14a017f8630ddd5c91dbeb9cb9be4c92"
HOST="syedco.com"
ENDPOINT="https://api.indexnow.org/indexnow"
KEY_LOCATION="https://syedco.com/${KEY}.txt"

if [ "$#" -lt 1 ]; then
  echo "Usage: $0 https://syedco.com/ [https://syedco.com/another-page/ ...]" >&2
  exit 1
fi

for url in "$@"; do
  case "$url" in
    https://syedco.com|https://syedco.com/*) ;;
    *)
      echo "Each URL must be a full https://syedco.com/ address: $url" >&2
      exit 1
      ;;
  esac
done

payload=$(python3 - "$HOST" "$KEY" "$KEY_LOCATION" "$@" <<'PY'
import json, sys
host, key, key_location = sys.argv[1:4]
urls = sys.argv[4:]
print(json.dumps({
    "host": host,
    "key": key,
    "keyLocation": key_location,
    "urlList": urls,
}, separators=(",", ":")))
PY
)

curl -sS -X POST "$ENDPOINT" \
  -H "Content-Type: application/json; charset=utf-8" \
  --data "$payload"
echo

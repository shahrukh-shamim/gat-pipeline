#!/usr/bin/env bash
# Fetches a Trello card's description and writes it, along with the ticket
# code, to a JSON file the static site can fetch at runtime.
#
# Usage: trello-fetch-meta.sh <card-number> <ticket-code> <output-path>
# Requires env vars: TRELLO_KEY, TRELLO_TOKEN, TRELLO_BOARD_ID

set -euo pipefail

CARD_NUMBER="$1"
TICKET="$2"
OUTPUT_PATH="$3"

curl -s -G "https://api.trello.com/1/boards/${TRELLO_BOARD_ID}/cards/${CARD_NUMBER}" \
  --data-urlencode "key=${TRELLO_KEY}" \
  --data-urlencode "token=${TRELLO_TOKEN}" \
  --data-urlencode "fields=desc" \
  | TICKET="$TICKET" python3 -c "
import json, os, sys

card = json.load(sys.stdin)
data = {
    'ticket': os.environ['TICKET'].upper(),
    'description': card.get('desc', '')
}
print(json.dumps(data))
" > "$OUTPUT_PATH"

echo "Wrote $OUTPUT_PATH"

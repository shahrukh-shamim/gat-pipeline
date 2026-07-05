#!/usr/bin/env bash
# Posts a comment to the Trello card matching a given ticket code.
#
# Assumption: the ticket code (e.g. "gat-357") appears somewhere in the
# card's title, e.g. "[GAT-357] Add login page". If your team links cards
# a different way (custom field, description tag, etc.), swap the lookup
# logic in the python3 block below.
#
# Usage: trello-comment.sh <ticket-code> <message>
# Requires env vars: TRELLO_KEY, TRELLO_TOKEN

set -euo pipefail

TICKET="$1"
MESSAGE="$2"

SEARCH_RESPONSE=$(curl -s -G "https://api.trello.com/1/search" \
  --data-urlencode "query=${TICKET}" \
  --data-urlencode "key=${TRELLO_KEY}" \
  --data-urlencode "token=${TRELLO_TOKEN}" \
  --data-urlencode "modelTypes=cards" \
  --data-urlencode "card_fields=id,name" \
  --data-urlencode "cards_limit=5")

CARD_ID=$(TICKET="$TICKET" python3 -c "
import json, os, sys
data = json.load(sys.stdin)
cards = data.get('cards', [])
ticket = os.environ['TICKET'].lower()
for c in cards:
    if ticket in c['name'].lower():
        print(c['id'])
        break
" <<< "$SEARCH_RESPONSE")

if [ -z "$CARD_ID" ]; then
  echo "::warning::No Trello card found matching ticket ${TICKET}. Skipping comment."
  exit 0
fi

curl -s -X POST "https://api.trello.com/1/cards/${CARD_ID}/actions/comments" \
  --data-urlencode "text=${MESSAGE}" \
  --data-urlencode "key=${TRELLO_KEY}" \
  --data-urlencode "token=${TRELLO_TOKEN}" > /dev/null

echo "Posted comment to Trello card ${CARD_ID}: ${MESSAGE}"

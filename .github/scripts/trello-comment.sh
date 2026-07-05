#!/usr/bin/env bash
# Posts a comment to the Trello card with the given card number (idShort) -
# a direct fetch, not a title search. Deterministic: one number, one card.
#
# Usage: trello-comment.sh <card-number> <message>
# Requires env vars: TRELLO_KEY, TRELLO_TOKEN, TRELLO_BOARD_ID

set -euo pipefail

CARD_NUMBER="$1"
MESSAGE="$2"

CARD_ID=$(curl -s -G "https://api.trello.com/1/boards/${TRELLO_BOARD_ID}/cards/${CARD_NUMBER}" \
  --data-urlencode "key=${TRELLO_KEY}" \
  --data-urlencode "token=${TRELLO_TOKEN}" \
  --data-urlencode "fields=id" | python3 -c "import json, sys; print(json.load(sys.stdin).get('id', ''))")

if [ -z "$CARD_ID" ]; then
  echo "::warning::No Trello card numbered ${CARD_NUMBER} found on board ${TRELLO_BOARD_ID}. Skipping comment."
  exit 0
fi

curl -s -X POST "https://api.trello.com/1/cards/${CARD_ID}/actions/comments" \
  --data-urlencode "text=${MESSAGE}" \
  --data-urlencode "key=${TRELLO_KEY}" \
  --data-urlencode "token=${TRELLO_TOKEN}" > /dev/null

echo "Posted comment to Trello card #${CARD_NUMBER} (${CARD_ID}): ${MESSAGE}"

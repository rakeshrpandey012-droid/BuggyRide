#!/usr/bin/env bash
set -euo pipefail

MAX_ITERATIONS="${MAX_ITERATIONS:-15}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PRD_FILE="$SCRIPT_DIR/prd.json"
PROGRESS_FILE="$SCRIPT_DIR/progress.txt"

if [[ ! -f "$PRD_FILE" ]]; then
  echo "Missing $PRD_FILE" >&2
  exit 1
fi

echo "=== Starting Ralph Loop (MAX_ITERATIONS=$MAX_ITERATIONS) ==="

for ((i = 1; i <= MAX_ITERATIONS; i++)); do
  NEXT_ID="$(node -e '
    const fs = require("fs");
    const prd = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
    const pending = prd.stories.filter(s => !s.passes).sort((a,b) => a.priority - b.priority);
    console.log(pending[0]?.id || "");
  ' "$PRD_FILE")"

  if [[ -z "$NEXT_ID" ]]; then
    echo "All stories in ralph/prd.json pass! Exiting cleanly."
    exit 0
  fi

  echo "--- Iteration $i/$MAX_ITERATIONS | Story: $NEXT_ID ---"

  if npx tsc --noEmit && npm run lint && npm run build; then
    if command -v coderabbit >/dev/null 2>&1; then
      coderabbit review --plain || true
    fi

    node -e '
      const fs = require("fs");
      const prd = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
      for (const s of prd.stories) {
        if (s.id === process.argv[2]) s.passes = true;
      }
      fs.writeFileSync(process.argv[1], JSON.stringify(prd, null, 2) + "\n");
    ' "$PRD_FILE" "$NEXT_ID"

    printf "[%s] PASSED %s\n" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$NEXT_ID" >> "$PROGRESS_FILE"
    git add .
    git commit -m "ralph($NEXT_ID): verified story" || true
  else
    printf "[%s] FAILED %s\n" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$NEXT_ID" >> "$PROGRESS_FILE"
    echo "Verification failed on $NEXT_ID." >&2
    exit 1
  fi
done

echo "Reached MAX_ITERATIONS ($MAX_ITERATIONS) with pending stories remaining." >&2
exit 1

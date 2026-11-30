#!/usr/bin/env bash
# Headless verify for Deep Cuts. Run from the repo root: bash tools/verify.sh [compile|content|test|build|all]
# Must work from a clean shell after `npm install`, with no dev server needed.
# Prints one PASS/FAIL line per stage and exits non-zero on the first failure.
set -uo pipefail
cd "$(dirname "$0")/.."

stage() {  # stage <name> <command...>
  local name="$1"; shift
  local log; log="$(mktemp)"
  if "$@" >"$log" 2>&1; then
    echo "PASS $name"
  else
    echo "FAIL $name (last 40 lines)"; tail -n 40 "$log"; exit 1
  fi
}

compile() { stage compile npm run typecheck; }
content() { stage content npm run content:check; }
tests()   { stage test    npm test; }
build()   { stage build   npm run build; }

case "${1:-all}" in
  compile) compile ;;
  content) content ;;
  test)    tests ;;
  build)   build ;;
  all)     compile; content; tests; build ;;
  *) echo "usage: verify.sh [compile|content|test|build|all]"; exit 2 ;;
esac

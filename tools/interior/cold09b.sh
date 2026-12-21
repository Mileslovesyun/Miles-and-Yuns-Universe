#!/usr/bin/env bash
# Serve a5599ce and the candidate with the same Vite version and preview settings.
# No other benchmark should run during this series.
set -eu
out=${1:-evidence/interior/09b/cold}
for run in before1 after1 after2 before2 before3 after3; do
  case "$run" in
    before*) url=${BASE_URL:-http://localhost:4323} ;;
    after*) url=${MOONPINE_URL:-http://localhost:4320} ;;
  esac
  STARTUP_ONLY=1 MOONPINE_URL="$url" node tools/interior/profile.mjs "$out/$run"
done

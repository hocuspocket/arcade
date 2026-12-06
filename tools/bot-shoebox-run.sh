#!/bin/bash
# One bot process per seed, in parallel, then a table.   tools/bot-shoebox-run.sh [seeds=12] [level=1] [other bot args]
cd "$(dirname "$0")/.."
N=12; ARGS=()
for a in "$@"; do case "$a" in seeds=*) N="${a#seeds=}";; *) ARGS+=("$a");; esac; done
OUT=$(mktemp -d)
for s in $(seq 1 "$N"); do node tools/bot-shoebox.js from=$s seeds=1 json=1 "${ARGS[@]}" > "$OUT/$s.txt" & done
wait
node tools/bot-shoebox-sum.js "$OUT"/*.txt
rm -rf "$OUT"

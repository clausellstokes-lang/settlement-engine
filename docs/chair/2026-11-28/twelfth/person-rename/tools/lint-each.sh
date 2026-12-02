#!/bin/sh
# lint-each.sh <tree> <outfile>: every tests/lint test file run ALONE, exit and failing titles per file
T="$1"; OUT="$2"; : > "$OUT"
cd "$T" || exit 2
ls tests/lint/*.test.js tests/lint/*.test.jsx 2>/dev/null | sort | xargs -P 3 -I{} sh -c 'f="{}"; log=$(mktemp); npx vitest run "$f" > "$log" 2>&1; rc=$?; fails=$(grep -E "^ +(×|✗) " "$log" | sed -E "s/ [0-9]+ms$//" | sed -E "s/^ +//" | tr "\n" "|"); n=$(grep -E "^ +Tests " "$log" | head -1 | sed -E "s/^ +//"); echo "$f	$rc	$n	$fails" >> "$0"; rm -f "$log"' "$OUT"
sort -o "$OUT" "$OUT"

#!/bin/sh
# brief.sh <log>: one line per run: sha, file, counts, the failed tests' short names
awk '/^### /{if(h!="")print h" | "c" | "f; h=$3" "$4; c=""; f=""; next}
/^tests: /{c=$2"/"$4"p/"$6"f"}
/^FAIL: /{n=$0; sub(/^FAIL: /,"",n); f=f substr(n,1,60)"; "}
/^PROBE|^ESC|^PLANT|^RESTORE/{f=f substr($0,1,90)"; "}
END{if(h!="")print h" | "c" | "f}' "$1"

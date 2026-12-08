#!/bin/sh
# READER CLOSE 18: the PDF text of two trees, file by file (pdftotext). Usage: sh cmp-pdf.sh <outDir> <treeA> <treeB>
OUT=$1; A=$2; B=$3; same=0; moved=0; missing=0; bytes_same=0
for f in "$OUT/pdf-$A"/*.pdf; do
  n=$(basename "$f"); g="$OUT/pdf-$B/$n"
  if [ ! -f "$g" ]; then missing=$((missing+1)); continue; fi
  cmp -s "$f" "$g" && bytes_same=$((bytes_same+1))
  pdftotext -layout "$f" "$f.txt"; pdftotext -layout "$g" "$g.txt"
  if cmp -s "$f.txt" "$g.txt"; then same=$((same+1)); else moved=$((moved+1)); echo "MOVED $n: $(diff "$f.txt" "$g.txt" | grep -c '^[<>]') lines"; fi
done
echo "pdf text same=$same moved=$moved missing=$missing bytes_same=$bytes_same"

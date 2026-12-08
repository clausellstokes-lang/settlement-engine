#!/bin/sh
# WORDS CHECK B2: part 1's changed lines that carry no string (check12.mjs's P1-lines-without-strings.tsv), sorted by shape.
# A line is: a comment (// /* * {/*), a closer (only brackets, a closing tag), a JSX tag (an opening tag with no run of
# words), or other code (read by hand: STATE says what each group serves).
# Run from the repository root:  sh docs/chair/2026-12-08/seventeenth/words-check/B/tools/p1lines.sh <P1-lines-without-strings.tsv> > <out.tsv>
awk -F'\t' 'BEGIN{OFS="\t"; print "file","side+line","shape","source line"}
NR>1{t=$NF; gsub(/^[ \t]+/,"",t); c="other code";
 if (t=="") c="blank";
 else if (t ~ /^(\/\/|\/\*|\*|\{\/\*)/) c="comment";
 else if (t ~ /^(import|export \{|\} from)/) c="import";
 else if (t ~ /^[\]\)\}>;,\/ ]*$/ || t ~ /^<\/[A-Za-z.]+>$/ || t ~ /^\)\}?;?$/ ) c="closer";
 else if (t ~ /^<[A-Za-z.]+[^>]*>?$/ && t !~ /[a-z] [a-z]+ [a-z]/) c="jsx tag";
 print $1,$2,c,t}' "$1"

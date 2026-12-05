#!/bin/sh
# stopcheck.sh <out dir> — prints, per earlier stop, the lines as printed now (PDF compact + owner + player)
O=$1
c() { f=$O/$1/pdf.compact.txt; [ -f $f ] || sed 's/[[:space:]]\+/ /g; s/^ //' $O/$1/draft_brief.txt | grep -v '^\s*$' > $f; echo $f; }
for t in w1-town-1 w1-town-2 w1-town-3 w1-town-4 w1-town-5 w2-thorp-1 w2-thorp-2 w2-hamlet-1 w2-hamlet-2 w2-hamlet-3; do c $t >/dev/null; done
echo "== STOP-2 Ribatkala PDF (export dependency / exports)"; grep -n -i "export dependency\|EXPORTS\|None significant\|exports (" $O/w2-thorp-1/pdf.compact.txt | head -8
echo "== STOP-3 Caercombe Defense (owner, player)"; grep -n -i "walls keep\|slows trouble\|no proper gate\|wall" $O/w2-thorp-2/owner.txt | head -6; grep -n -i "walls keep\|slows trouble\|no proper gate" $O/w2-thorp-2/player.txt | head -4
echo "== STOP-4 every PDF (Internal Security row)"; for t in $(ls $O); do [ -f $O/$t/pdf.compact.txt ] && echo "$t: $(grep -A1 '^Internal Security' $O/$t/pdf.compact.txt | tr '\n' ' ' | cut -c1-150)"; done
echo "== STOP-5 Economic Survival (well-off towns)"; for t in w2-thorp-2 w2-hamlet-3 w2-hamlet-1; do echo "$t: $(grep -A1 '^Economic Survival' $O/$t/pdf.compact.txt | tr '\n' ' ' | cut -c1-200)"; done
echo "== STOP-6 Amarpeth PDF crime"; grep -n "Crime well-suppressed\|criminals in all but name\|criminal hands" $O/w1-town-2/pdf.compact.txt | head -5
echo "== STOP-7 heads (no crisis) vs Survival Crisis"; for t in w1-town-2 w1-town-3 w1-town-4 w2-hamlet-2; do echo "$t: $(grep -m1 -A1 '^01 Overview' $O/$t/pdf.compact.txt | tail -1 | cut -c1-160) | crisis hooks: $(grep -c 'Survival Crisis' $O/$t/pdf.compact.txt)"; done
echo "== STOP-8 economics heads + income"; for t in w2-hamlet-3 w1-town-1 w1-town-4 w2-hamlet-2 w1-town-2; do n=$(grep -n '^07 Economics' $O/$t/pdf.compact.txt | tail -1 | cut -d: -f1); echo "$t: $(sed -n "$((n+1))p" $O/$t/pdf.compact.txt | cut -c1-170)"; done
echo "== STOP-9 Novoichi Power (owner, player)"; grep -n "holds the governing seat\|Ruler\|outside the seat\|Holds power" $O/w1-town-1/owner.txt | head -6 | cut -c1-170; grep -n "holds the governing seat\|Ruler\|outside the seat\|Holds power" $O/w1-town-1/player.txt | head -6 | cut -c1-170
echo "== STOP-10 Novoichi 05 buyable"; grep -n "buyable\|Fired brick\|Roof tiles\|Abandoned" $O/w1-town-1/pdf.compact.txt | head -8 | cut -c1-170
echo "== STOP-11 Lipotsy sick care (owner, player, PDF)"; for s in owner.txt player.txt pdf.compact.txt; do echo "$s: $(grep -o 'no healer to call on[^.]*\|healer[^.]*\.\|Care for the sick[^.]*\.\|Clergy care[^.]*' $O/w1-town-4/$s | head -3 | tr '\n' '|')"; done
echo "== STOP-12 06 strips"; for t in $(ls $O); do [ -f $O/$t/pdf.compact.txt ] && echo "$t: $(grep -m1 -A1 '^Total' $O/$t/pdf.compact.txt | tr '\n' ' ' | cut -c1-120)"; done

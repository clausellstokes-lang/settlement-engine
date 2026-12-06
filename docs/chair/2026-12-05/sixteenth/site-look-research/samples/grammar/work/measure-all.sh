#!/bin/sh
cd /tmp/claude-0/s/272501939186/scratchpad/samples/grammar
for spec in "create:/create:" "settlements:/settlements:" "world-map:/realm:" "compendium:/compendium:" "about:/about/what-this-is:" "gallery:/gallery:" "pricing:/pricing:" "account:/pricing:--bg=account"; do
  name=$(echo "$spec" | cut -d: -f1); route=$(echo "$spec" | cut -d: -f2); extra=$(echo "$spec" | cut -d: -f3)
  for w in 1440 390; do node mount.cjs "$route" specimen.html - $w work/m-$name-$w --dsf=1 --no-full --measure $extra > /dev/null || echo FAIL $name $w; done
done
echo done

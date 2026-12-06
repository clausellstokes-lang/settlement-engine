#!/bin/sh
cd /tmp/claude-0/s/272501939186/scratchpad/samples/grammar
for spec in "create:/create:" "settlements:/settlements:" "world-map:/realm:" "compendium:/compendium:" "about:/about/what-this-is:" "gallery:/gallery:" "pricing:/pricing:" "account:/pricing:--bg=account"; do
  name=$(echo "$spec" | cut -d: -f1); route=$(echo "$spec" | cut -d: -f2); extra=$(echo "$spec" | cut -d: -f3)
  for w in 1440 390; do
    if [ "$name" = pricing ] || [ "$name" = compendium ]; then node mount.cjs "$route" specimen.html - $w out/$name-$w --focus=#sg-culture $extra > /dev/null || echo FAIL $name $w
    else node mount.cjs "$route" specimen.html - $w out/$name-$w --no-full $extra > /dev/null || echo FAIL $name $w; fi
  done
done
node mount.cjs /pricing specimen.html work/alt-no-scrim.css 390 out/alt-noscrim-pricing-390 --no-full >/dev/null
node mount.cjs /pricing specimen.html work/alt-no-scrim.css 1440 out/alt-noscrim-pricing-1440 --no-full >/dev/null
echo done

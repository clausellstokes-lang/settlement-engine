#!/bin/sh
# captures (dsf 2, out/) and measures (dsf 1, work/m-*) of the specimen on the eight paintings
cd /tmp/claude-0/s/272501939186/scratchpad/samples/grammar
run() { node mount.cjs "$@" > /dev/null || echo "FAILED: $*"; }
for spec in "create:/create:" "settlements:/settlements:" "world-map:/realm:" "compendium:/compendium:" "about:/about/what-this-is:" "gallery:/gallery:" "pricing:/pricing:" "account:/pricing:--bg=account"; do
  name=$(echo "$spec" | cut -d: -f1); route=$(echo "$spec" | cut -d: -f2); extra=$(echo "$spec" | cut -d: -f3)
  for w in 1440 390; do
    if [ "$name" = pricing ] || [ "$name" = compendium ]; then
      run "$route" specimen.html - $w out/$name-$w --focus=#sg-culture $extra
    else
      run "$route" specimen.html - $w out/$name-$w --no-full $extra
    fi
    run "$route" specimen.html - $w work/m-$name-$w --dsf=1 --no-full --measure $extra
    run "$route" - - $w out/old-$name-$w --old --no-full $extra
  done
done
echo done

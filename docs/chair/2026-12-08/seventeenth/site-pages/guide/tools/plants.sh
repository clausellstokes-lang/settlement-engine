#!/bin/sh
# plants.sh: SITE-PAGE GUIDE 2. Each plant: sha256 the file, apply one change, run the one test (its arm must red),
# restore from a copy, sha256 equal. Run from the repository root: sh docs/chair/2026-12-08/seventeenth/site-pages/guide/tools/plants.sh
S=${TMPDIR:-/tmp}
plant() {
    f="$1"; old="$2"; new="$3"; t="$4"
  a=$(sha256sum "$f" | cut -c1-16); cp "$f" $S/plant.bak
  python3 -c "import sys;p,o,n=sys.argv[1:];s=open(p).read();assert s.count(o)==1,'not once';open(p,'w').write(s.replace(o,n))" "$f" "$old" "$new" || exit 9
  npx vitest run "$t" > $S/plant.log 2>&1
  r=$(grep -E "^ +Tests " $S/plant.log | tr -s ' ')
  cp $S/plant.bak "$f"; b=$(sha256sum "$f" | cut -c1-16)
  echo "$f | $r | sha $a -> $b $( [ "$a" = "$b" ] && echo EQUAL || echo DIFFER)"
  grep -E "×" $S/plant.log | head -3
}
H=src/components/HowToUse.jsx; G=tests/components/guideGrammar.test.jsx; L=src/components/howto/LivingWorldTab.jsx
plant $H 'className="sg-sheet sg-sheet--reading"' 'className="sg-sheet"' $G                     # arm 1
plant $H '  return <p>{children}</p>;
}' '  return <p style={{ fontSize: 12 }}>{children}</p>;
}' $G                                                                                            # arm 2 (a tip)
plant $H 'href={`#${u.anchor}`}' 'href={`#${u.anchor}x`}' $G                                   # arm 3
plant $H '            <SubHead>{question}</SubHead>' '            <h4>{question}</h4>' $G       # arm 4
plant $L '<span className="guide-caps" title={CARTOGRAPHER_GLOSS}>{t('"'"'aboutLiving.premiumChip'"'"')}</span>
      </div>
      <p>{claim}</p>' '<span className="guide-caps" title={CARTOGRAPHER_GLOSS} style={{ borderRadius: 999 }}>{t('"'"'aboutLiving.premiumChip'"'"')}</span>
      </div>
      <p>{claim}</p>' $G                                                                         # arm 2 (the Living world)
plant $L '<UnderDevelopmentMark doors={DOOR.REALM} block />' '<UnderDevelopmentMark doors={DOOR.REALM} ground="dark" block />' tests/components/doorsGuideLivingWorld.test.jsx   # ruling 1
plant $H "import { t } from '../copy/index.js';" "import { t } from '../copy/index.js';
import PageHeader from './primitives/PageHeader.jsx';" tests/components/aboutSplit.test.jsx       # ruling 3 (no shared header)
plant $H '        <h1>{header.title}</h1>' '        <h1>{header.title}</h1>
        <h1>x</h1>' tests/components/aboutSplit.test.jsx                                         # ruling 3 (one h1)
# SITE-PAGE GUIDE 5 (finding G-1): the line moved back outside the link (as on the join 4945e4495): arm 5 must red.
plant $H '      <a href={`/compendium?tab=${tab}`}>
        <span>{label}</span>
        <span className="guide-after">{desc}</span>
      </a>' '      <a href={`/compendium?tab=${tab}`}>{label}</a>
      <span className="guide-after">{desc}</span>' $G                                            # arm 5 (G-1)

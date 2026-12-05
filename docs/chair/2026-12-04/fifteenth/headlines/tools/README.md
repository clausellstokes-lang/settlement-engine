# HEADLINES measure tools (2026-12-05)

## M2, the magic shop (`../M2-MAGIC-SHOP.md`)

To re-run it after a build (any tree):

    cp docs/chair/2026-12-04/fifteenth/headlines/tools/m2MagicShop.harness.js tests/zz_m2.test.js
    HL_ROOT=$PWD PER=100 OUT=/tmp/m2.json npx vitest run tests/zz_m2.test.js
    rm tests/zz_m2.test.js
    python3 docs/chair/2026-12-04/fifteenth/headlines/tools/m2_magic_shop_analyse.py /tmp/m2.json /tmp/m2-res.json

- **What it reads:** 600 births at the defaults (`m2-<size>-<culture>-<i>`, 100 per size), about 3 minutes. The harness
  writes what each town prints: the Magical-services panel and every Services row, each house's printed description
  (`institutionDescShown`, owner), the chain cards' outputs (`chainOutputsShown`) and the Exports (`tradeListsAsPrinted`).
- **What it prints:** the towns that name a magical good the Services tab does not offer, split by size, by where the good is
  named (house, chain, export) and by family; and the reverse (a panel row whose house is not in the town).
- **How the ten families are matched** (scrolls, spellcasting, identification, enchanting, magic items, potions, reagents,
  teleportation, planar, magical entertainment): case-blind words, listed in `FAM` at the top of the judge.
  - A family is **offered** where any Services row names it.
  - A **mention** is the family named in a magic house's printed description, a chain card's printed output, or a printed
    export.
  - "Ritual components" is not counted as magical.
- **The baseline at 636ad85a4d** (src equal to the line's 9d8a1b64ac): 245 of 600; by where: chain 206, export 129,
  house 141; by family: scrolls 118, magical entertainment 99, potions 93, spellcasting 82, identification 47, enchanting 33,
  magic items 30, reagents 18; the reverse 0.

## M1, culture leaks (`../M1-CULTURE-LEAKS.md`)

To run it (any tree): copy both files beside point 127's grid, run in shards (vitest runs the files in parallel), then
remove them:

    cp $T/m1Words.mjs tests/components/m1Words.mjs
    for s in a b c d; do cp $T/m1CultureLeaks.harness.jsx tests/components/zz_m1_$s.test.jsx; done
    # give each shard its cultures, e.g. by editing M1_CULTURES at the file's head, or run one shard at a time with
    M1_CULTURES=mesoamerican PER=50 OUTDIR=/tmp/m1 SHARD=c npx vitest run tests/components/zz_m1_c.test.jsx
    python3 $T/m1_culture_leaks_analyse.py /tmp/m1
    rm tests/components/m1Words.mjs tests/components/zz_m1_*.test.jsx

- **What it does:** per town (`m1-<culture>-<i>`, the defaults with the culture dial set), it renders the owner's page
  (`OutputContainer`) and the players' page (`PartyLinkView`), each walked whole, plus the PDF's state prose. Every line is
  judged by the classes in `m1Words.mjs`.
- **Where each hit is written:** "stored" where the word, with at least 12 characters of its context, stands in a string of
  the stored town; else "print".
- **Run time:** about 12 s a town. The baseline run was 550 towns in 4 shards, 25 minutes.
- **The baseline:** 420 of 550 towns print a foreign word of classes 1 to 4. The table by class and culture is in the
  report.

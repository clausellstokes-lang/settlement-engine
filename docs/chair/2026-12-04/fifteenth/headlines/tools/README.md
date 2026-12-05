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

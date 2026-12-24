# COMPENDIUM: STATE

- Stands: Economy (Goods and services, Prices, Resources), the institutions' Needs, Makes and Flows into, the crises'
  three facts, Powers and people with its two new parts and the scale of a power's strength, the Guide's groups.
- Changed sentences, each with the code that says so:
  - Goods: what a place makes follows its institutions and land, not its size; a crisis "can" change both
    (`goodsTownInputs.js:160`, `src/data/goodsTable.js:234`: not every crisis has a row).
  - Prices: none either where the institution pays or the entry is stopped (`priceShown.js:9`). "From outside", not
    "from far away": carriage is what counts (`goodsAccount.js:307`). "What it is made of is dear." is added (`:308`).
  - Places: "up to three", and "as a rule": the seat, a place given by hand and the lord of a power stand above the
    sum (`standing.js:216`). Ties count only with others of the same power (`standing.js:168`).
  - Ties: A Secret Between Them, Money on Account (`widenedTieLines.js:221`, `:196`), Outstanding Debt (`npcData.js:2735`).
  - Guide: only what is paid for has a price; Abundant and Depleted stand beside a resource, not under it.
- Held and true as they stood: exports and imports, food security, outlook, supply chains, what magic can make up for.
- B: how many rows each fact has is pinned in `tests/ui/compendiumInstitutionsPage.test.jsx`. The longest run is that of
  Farmland and Subsistence farming. On the change page the longest description is lower than before at both widths: not
  restless. The heights are in the report, not here.
- F: nine words, below. Not laid.
- Left for the join: the tests red on the base too (below), and the readers' register
  (`scripts/.observed-shape-readers-baseline.json`), two rows of which this lane retired (`institutionFacts.js` no longer
  reads the chains). It is sealed as a whole and already behind on the base, so it is not touched here.

## Decided here
- Powers and people has "How strong a power is": the Power page prints the word. Bounds from `powerBands.js:15`.
- Iron is printed as the goods table prints it, "Iron", not "Bar iron". Goods come before services in a crisis's row, and
  a famine names bread first. A crisis that moves nothing (Infiltrated) has no rows. Crises do not fold on this page.
- An institution that works the land makes what its home ground gives. "Flows into" counts goods that can be carried.
- What a crisis costs and the land's two figures are baked, so the goods tables stay off the first page.
- The Guide's map of controls moved to `src/components/guideControls.js`, for the limit on a file's length.
- `public/sitemap.xml` is made anew: it was behind on the base, and the new entries have their own addresses.
- One commit holds Economy, crises and powers: they share one generated file.

## F: what neither page explains, the most useful first
1. Contender: One of the strongest powers that might take the seat. Three at most.
2. Could contend: Strong enough to, but tied to whoever rules.
3. Fully exploited: Two or more institutions here work it.
4. Defensive posture, from best to worst: Fortress, Well-Defended, Defensible, Lightly Defended, Vulnerable, Undefended.
5. Magic, Availability, Control, Price, Risk: How easy it is to find, who oversees it, what it costs, and how dangerous it is.
6. Reliance on magic: None, Present, Relied upon or Integral: how much would fail without it.
7. Contained (Criminal opportunity): There is little room for crime.
8. High, moderate and low tension: How bitter a quarrel between two powers is.
9. Raised by this power: The power founded this institution.

## Tests red on the base too
domainGeneratorsBoundary, supplyTablesLazy, supplyGoods, supplyTownInputs, settlementQuickGuide, oneSpelling.walker,
defenseSupplyUnderACrisis, priceMoves, townPowersFreshRow, townPowersCanonElsewhere, supplyStoryLaw,
sectionListLive (R1), sourceCitationIntegrity, observedShapeReaders.

## Pictures
A script run outside the repository opens the dev server with Playwright at 1440, 820 and 390 wide: `/compendium/economy`,
`/compendium/stress`, `/compendium/powers`, `/compendium/institutions#inst-blacksmith`, `/about/guide`. Nothing is cut and
nothing scrolls sideways. A word stands alone on a last line only in two facts of Governments and two older Guide lines.
